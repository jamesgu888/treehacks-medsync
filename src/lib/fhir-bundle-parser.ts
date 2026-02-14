/**
 * FHIR Bundle Parser
 * Parses FHIR R4 Bundle JSON (Synthea, Epic, Apple Health, Cerner)
 * into internal app types for medication reconciliation.
 */

import type { Allergy, Condition, LabResult } from '@/types'
import type {
  FHIRPatient,
  FHIRMedicationRequest,
  FHIRMedicationStatement,
  FHIRObservation,
  FHIRCondition,
  FHIRAllergyIntolerance,
  FHIRCodeableConcept,
  FHIRResource,
} from '@/lib/fhir'
import { CODE_SYSTEMS } from '@/lib/fhir'

// ============================================
// Types
// ============================================

export interface MedEntry {
  name: string
  dose: string
  freq: string
  route: string
  prescriber: string
  isNew: boolean
}

export interface ParsedPatient {
  name: string
  age: number
  gender: string
  mrn: string
}

export interface ParsedLab {
  name: string
  value: number
  unit: string
  status: string
  ref: string
}

export interface FHIRImportResult {
  patient: ParsedPatient | null
  medications: MedEntry[]
  labs: ParsedLab[]
  conditions: Condition[]
  allergies: Allergy[]
  warnings: string[]
}

interface BundleEntry {
  resource?: FHIRResource & Record<string, unknown>
  fullUrl?: string
}

interface FHIRBundle {
  resourceType: string
  type?: string
  entry?: BundleEntry[]
}

// ============================================
// Main Entry Point
// ============================================

const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50 MB

export function validateFileSize(size: number): string | null {
  if (size > MAX_FILE_SIZE) {
    return `File is too large (${(size / 1024 / 1024).toFixed(1)} MB). Maximum supported size is 50 MB.`
  }
  return null
}

export function parseFHIRBundle(json: unknown): FHIRImportResult {
  const warnings: string[] = []
  const result: FHIRImportResult = {
    patient: null,
    medications: [],
    labs: [],
    conditions: [],
    allergies: [],
    warnings,
  }

  // Handle top-level array (Apple Health export style)
  if (Array.isArray(json)) {
    json = {
      resourceType: 'Bundle',
      type: 'collection',
      entry: json.map((resource: unknown) => ({ resource })),
    }
    warnings.push('Input was an array — wrapped as a FHIR Bundle collection.')
  }

  if (!json || typeof json !== 'object') {
    warnings.push('Invalid input: expected a JSON object.')
    return result
  }

  const bundle = json as FHIRBundle

  if (bundle.resourceType !== 'Bundle') {
    warnings.push(
      `Not a FHIR Bundle: resourceType is "${bundle.resourceType || 'missing'}". Expected "Bundle".`
    )
    return result
  }

  const entries = bundle.entry
  if (!entries || !Array.isArray(entries) || entries.length === 0) {
    warnings.push('Bundle contains no entries.')
    return result
  }

  // Index resources by type and by fullUrl/id for reference resolution
  const resourcesByType: Record<string, (FHIRResource & Record<string, unknown>)[]> = {}
  const resourceIndex = new Map<string, FHIRResource & Record<string, unknown>>()

  for (const entry of entries) {
    // Synthea "transaction" bundles nest resource inside entry.resource
    const resource = entry.resource ?? (entry as unknown as FHIRResource & Record<string, unknown>)
    if (!resource || !resource.resourceType) continue

    const type = resource.resourceType as string
    if (!resourcesByType[type]) resourcesByType[type] = []
    resourcesByType[type].push(resource)

    // Index by fullUrl and by Type/id
    if (entry.fullUrl) {
      resourceIndex.set(entry.fullUrl, resource)
    }
    if (resource.id) {
      resourceIndex.set(`${type}/${resource.id}`, resource)
    }
  }

  // Parse Patient
  const patients = resourcesByType['Patient'] as unknown as FHIRPatient[] | undefined
  if (patients && patients.length > 0) {
    result.patient = parsePatient(patients[0])
    if (patients.length > 1) {
      warnings.push(`Found ${patients.length} patients — using the first one.`)
    }
  } else {
    warnings.push('No Patient resource found in bundle.')
  }

  // Parse Medications (MedicationRequest + MedicationStatement)
  const medRequests = (resourcesByType['MedicationRequest'] || []) as unknown as FHIRMedicationRequest[]
  const medStatements = (resourcesByType['MedicationStatement'] || []) as unknown as FHIRMedicationStatement[]

  const medNames = new Set<string>()

  for (const req of medRequests) {
    if (isFilteredMedStatus(req.status)) continue
    const med = parseMedicationRequest(req, resourceIndex)
    if (med && !medNames.has(med.name.toLowerCase())) {
      medNames.add(med.name.toLowerCase())
      result.medications.push(med)
    }
  }

  for (const stmt of medStatements) {
    if (isFilteredMedStatus(stmt.status)) continue
    const med = parseMedicationStatement(stmt, resourceIndex)
    if (med && !medNames.has(med.name.toLowerCase())) {
      medNames.add(med.name.toLowerCase())
      result.medications.push(med)
    }
  }

  if (result.medications.length === 0 && (medRequests.length > 0 || medStatements.length > 0)) {
    warnings.push('Medication resources found but none were active/usable.')
  } else if (medRequests.length === 0 && medStatements.length === 0) {
    warnings.push('No MedicationRequest or MedicationStatement resources found.')
  }

  // Parse Labs (Observations with laboratory category and numeric value)
  // Deduplicate: keep only the most recent value per test name
  const observations = (resourcesByType['Observation'] || []) as unknown as FHIRObservation[]
  const labsByName = new Map<string, { lab: ParsedLab; date: string }>()
  for (const obs of observations) {
    if (!isLabObservation(obs)) continue
    const lab = parseObservation(obs)
    if (!lab) continue
    const key = lab.name.toLowerCase()
    const date = obs.effectiveDateTime || ''
    const existing = labsByName.get(key)
    if (!existing || date > existing.date) {
      labsByName.set(key, { lab, date })
    }
  }
  result.labs = Array.from(labsByName.values()).map(e => e.lab)

  if (result.labs.length === 0 && observations.length > 0) {
    warnings.push('Observations found but none were laboratory results with numeric values.')
  } else if (observations.length === 0) {
    warnings.push('No Observation resources found.')
  }

  // Parse Conditions
  const conditions = (resourcesByType['Condition'] || []) as unknown as FHIRCondition[]
  for (const cond of conditions) {
    const parsed = parseCondition(cond)
    if (parsed) result.conditions.push(parsed)
  }

  // Parse Allergies
  const allergies = (resourcesByType['AllergyIntolerance'] || []) as unknown as FHIRAllergyIntolerance[]
  for (const allergy of allergies) {
    const parsed = parseAllergy(allergy)
    if (parsed) result.allergies.push(parsed)
  }

  return result
}

// ============================================
// Individual Resource Parsers
// ============================================

function parsePatient(fhir: FHIRPatient): ParsedPatient {
  // Extract name
  let name = 'Unknown Patient'
  if (fhir.name && fhir.name.length > 0) {
    const n = fhir.name[0]
    if (n.text) {
      name = n.text
    } else {
      const parts: string[] = []
      if (n.prefix) parts.push(...n.prefix)
      if (n.given) parts.push(...n.given)
      if (n.family) parts.push(n.family)
      if (parts.length > 0) name = parts.join(' ')
    }
  }

  // Calculate age from birthDate
  let age = 0
  if (fhir.birthDate) {
    const birth = new Date(fhir.birthDate)
    const now = new Date()
    age = now.getFullYear() - birth.getFullYear()
    const monthDiff = now.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
      age--
    }
  }

  // Extract MRN
  let mrn = ''
  if (fhir.identifier) {
    const mrnId = fhir.identifier.find(
      id => id.type?.coding?.some(c => c.code === 'MR') || id.system?.includes('mrn')
    )
    mrn = mrnId?.value || fhir.identifier[0]?.value || ''
  }
  if (!mrn && fhir.id) mrn = fhir.id

  const gender = fhir.gender
    ? fhir.gender.charAt(0).toUpperCase() + fhir.gender.slice(1)
    : 'Unknown'

  return { name, age, gender, mrn }
}

function parseMedicationRequest(
  req: FHIRMedicationRequest,
  resourceIndex: Map<string, FHIRResource & Record<string, unknown>>
): MedEntry | null {
  const name = resolveMedicationName(
    req.medicationCodeableConcept,
    req.medicationReference,
    resourceIndex
  )
  if (!name) return null

  const dosage = req.dosageInstruction?.[0]
  return {
    name,
    dose: extractDose(dosage),
    freq: extractFrequency(dosage),
    route: extractRoute(dosage),
    prescriber: req.requester?.display || '',
    isNew: false,
  }
}

function parseMedicationStatement(
  stmt: FHIRMedicationStatement,
  resourceIndex: Map<string, FHIRResource & Record<string, unknown>>
): MedEntry | null {
  const name = resolveMedicationName(
    stmt.medicationCodeableConcept,
    stmt.medicationReference,
    resourceIndex
  )
  if (!name) return null

  const dosage = stmt.dosage?.[0]
  return {
    name,
    dose: extractDose(dosage),
    freq: extractFrequency(dosage),
    route: extractRoute(dosage),
    prescriber: stmt.informationSource?.display || '',
    isNew: false,
  }
}

// Common lab reference ranges (adult), sourced from NCBI NBK613071.
// Lookup uses longest-matching pattern, so ordering doesn't matter for correctness.
const REFERENCE_RANGES: { pattern: string; low: number; high: number }[] = [
  // --- Urinalysis ---
  { pattern: 'glucose [mass/volume] in urine', low: 0, high: 15 },
  { pattern: 'glucose in urine', low: 0, high: 15 },
  { pattern: 'protein [mass/volume] in urine', low: 0, high: 14 },
  { pattern: 'protein in urine', low: 0, high: 14 },
  { pattern: 'leukocytes [#/area] in urine', low: 0, high: 5 },
  { pattern: 'leukocytes in urine', low: 0, high: 5 },
  { pattern: 'specific gravity of urine', low: 1.002, high: 1.030 },
  { pattern: 'ph of urine', low: 5.0, high: 8.0 },

  // --- CBC (NCBI / Cleveland Clinic) ---
  { pattern: 'leukocytes [#/volume] in blood', low: 4.0, high: 10.0 },
  { pattern: 'erythrocytes [#/volume] in blood', low: 4.0, high: 5.5 },
  { pattern: 'hemoglobin [mass/volume] in blood', low: 12.0, high: 17.0 },
  { pattern: 'hematocrit [volume fraction]', low: 36, high: 52 },
  { pattern: 'mcv [entitic volume]', low: 80, high: 100 },
  { pattern: 'mcv', low: 80, high: 100 },
  { pattern: 'mch [entitic mass]', low: 27, high: 33 },
  { pattern: 'mchc [mass/volume]', low: 31.5, high: 35.5 },
  { pattern: 'mchc', low: 31.5, high: 35.5 },
  { pattern: 'erythrocyte distribution width', low: 11.5, high: 14.5 },
  { pattern: 'erythrocyte [distwidth]', low: 39, high: 46 },
  { pattern: 'platelet distribution width', low: 9.0, high: 17.0 },
  { pattern: 'platelet [entitic mean volume]', low: 7.5, high: 11.5 },
  { pattern: 'platelets [#/volume]', low: 150, high: 400 },
  { pattern: 'platelets', low: 150, high: 400 },

  // --- BMP / CMP (NCBI) ---
  { pattern: 'glucose [mass/volume] in serum', low: 65, high: 110 },
  { pattern: 'glucose [mass/volume] in blood', low: 65, high: 110 },
  { pattern: 'glucose', low: 65, high: 110 },
  { pattern: 'urea nitrogen', low: 8, high: 21 },
  { pattern: 'creatinine', low: 0.8, high: 1.3 },
  { pattern: 'calcium', low: 8.5, high: 10.2 },
  { pattern: 'sodium', low: 135, high: 145 },
  { pattern: 'potassium', low: 3.5, high: 5.0 },
  { pattern: 'chloride', low: 95, high: 105 },
  { pattern: 'carbon dioxide', low: 23, high: 29 },
  { pattern: 'bicarbonate', low: 22, high: 28 },

  // --- Liver panel (NCBI) ---
  { pattern: 'alanine aminotransferase', low: 5, high: 30 },
  { pattern: 'aspartate aminotransferase', low: 5, high: 30 },
  { pattern: 'alkaline phosphatase', low: 50, high: 100 },
  { pattern: 'bilirubin', low: 0.1, high: 1.2 },
  { pattern: 'albumin', low: 3.4, high: 5.4 },
  { pattern: 'total protein', low: 6.0, high: 8.3 },
  { pattern: 'globulin', low: 2.0, high: 3.5 },

  // --- Lipid panel (NCBI) ---
  { pattern: 'cholesterol [mass/volume] in serum', low: 0, high: 200 },
  { pattern: 'cholesterol in ldl', low: 0, high: 130 },
  { pattern: 'cholesterol in hdl', low: 40, high: 80 },
  { pattern: 'triglyceride', low: 0, high: 150 },

  // --- Coagulation (NCBI) ---
  { pattern: 'inr', low: 0.9, high: 1.2 },
  { pattern: 'prothrombin time', low: 11, high: 14 },

  // --- Thyroid (NCBI) ---
  { pattern: 'tsh', low: 0.5, high: 5.0 },

  // --- Kidney ---
  { pattern: 'glomerular filtration', low: 60, high: 999 },

  // --- A1c (ADA guidelines) ---
  { pattern: 'hemoglobin a1c', low: 4.0, high: 5.7 },
]

function lookupReferenceRange(name: string): { low: number; high: number } | null {
  const lower = name.toLowerCase()
  // Find the longest matching pattern (most specific match)
  let best: { low: number; high: number } | null = null
  let bestLen = 0
  for (const entry of REFERENCE_RANGES) {
    if (lower.includes(entry.pattern) && entry.pattern.length > bestLen) {
      best = { low: entry.low, high: entry.high }
      bestLen = entry.pattern.length
    }
  }
  return best
}

function parseObservation(obs: FHIRObservation): ParsedLab | null {
  if (obs.valueQuantity?.value == null) return null

  const name = obs.code?.text || obs.code?.coding?.[0]?.display || 'Unknown Test'
  const value = obs.valueQuantity.value
  const unit = obs.valueQuantity.unit || ''

  // Determine reference range from FHIR data
  let refLow: number | null = null
  let refHigh: number | null = null
  let refText = ''

  if (obs.referenceRange && obs.referenceRange.length > 0) {
    const range = obs.referenceRange[0]
    if (range.text) refText = range.text
    if (range.low?.value != null) refLow = range.low.value
    if (range.high?.value != null) refHigh = range.high.value
  }

  // Fallback to built-in reference ranges if not provided
  if (refLow == null && refHigh == null) {
    const fallback = lookupReferenceRange(name)
    if (fallback) {
      refLow = fallback.low
      refHigh = fallback.high
    }
  }

  if (refLow != null && refHigh != null && !refText) {
    if (refLow === 0 && refHigh < 900) {
      refText = `<${refHigh}`
    } else if (refHigh >= 900) {
      refText = `>${refLow}`
    } else {
      refText = `${refLow}-${refHigh}`
    }
  }

  // Determine status from interpretation or by comparing to range
  let status = 'normal'
  if (obs.interpretation?.[0]?.coding?.[0]?.code) {
    const code = obs.interpretation[0].coding[0].code
    if (code === 'H' || code === 'HH') status = 'high'
    else if (code === 'L' || code === 'LL') status = 'low'
    else if (code === 'A') status = 'high'
  } else if (refLow != null && refHigh != null) {
    if (refHigh < 900 && value > refHigh) status = 'high'
    else if (value < refLow) status = 'low'
  }

  return { name, value: Math.round(value * 100) / 100, unit, status, ref: refText || 'N/A' }
}

function parseCondition(cond: FHIRCondition): Condition | null {
  const display = cond.code?.text || cond.code?.coding?.[0]?.display
  if (!display) return null

  const code = cond.code?.coding?.[0]?.code || ''
  const clinicalStatus =
    (cond.clinicalStatus?.coding?.[0]?.code as Condition['clinicalStatus']) || 'active'

  return {
    id: cond.id || crypto.randomUUID(),
    code,
    display,
    clinicalStatus,
    onsetDate: cond.onsetDateTime,
  }
}

function parseAllergy(allergy: FHIRAllergyIntolerance): Allergy | null {
  const substance = allergy.code?.text || allergy.code?.coding?.[0]?.display
  if (!substance) return null

  const reaction = allergy.reaction?.[0]?.manifestation?.[0]?.text
    || allergy.reaction?.[0]?.manifestation?.[0]?.coding?.[0]?.display
    || 'Unknown reaction'

  const severity = allergy.reaction?.[0]?.severity || 'moderate'
  const criticality = allergy.criticality || 'unable-to-assess'

  return {
    id: allergy.id || crypto.randomUUID(),
    substance,
    reaction,
    severity,
    criticality,
  }
}

// ============================================
// Helpers
// ============================================

function isFilteredMedStatus(status: string): boolean {
  return status === 'entered-in-error' || status === 'cancelled' || status === 'draft'
}

const EXCLUDED_CATEGORIES = new Set(['vital-signs', 'survey', 'social-history', 'imaging', 'procedure', 'exam', 'activity'])

function isLabObservation(obs: FHIRObservation): boolean {
  // Must have a numeric value
  if (obs.valueQuantity?.value == null) return false
  // Skip entered-in-error
  if (obs.status === 'entered-in-error' || obs.status === 'cancelled') return false

  let hasLabCategory = false
  let hasExcludedCategory = false

  if (obs.category) {
    for (const cat of obs.category) {
      if (cat.coding) {
        for (const coding of cat.coding) {
          if (coding.code === 'laboratory' || coding.code === 'LAB') hasLabCategory = true
          if (coding.code && EXCLUDED_CATEGORIES.has(coding.code)) hasExcludedCategory = true
        }
      }
      const text = cat.text?.toLowerCase() || ''
      if (text.includes('lab')) hasLabCategory = true
      if (text.includes('vital') || text.includes('survey')) hasExcludedCategory = true
    }
  }

  // Explicit lab category → include
  if (hasLabCategory) return true
  // Explicit non-lab category → exclude
  if (hasExcludedCategory) return false
  // No category at all but has LOINC code → exclude common vitals/scores by unit
  if (obs.code?.coding?.some(c => c.system === CODE_SYSTEMS.LOINC)) {
    const unit = obs.valueQuantity?.unit?.toLowerCase() || ''
    const code = obs.code?.coding?.[0]?.display?.toLowerCase() || ''
    // Exclude vitals and scores
    if (unit === '{score}' || unit.includes('score')) return false
    if (code.includes('body height') || code.includes('body weight') || code.includes('body mass')
      || code.includes('heart rate') || code.includes('respiratory rate') || code.includes('blood pressure')
      || code.includes('body temperature') || code.includes('oxygen saturation')) return false
    return true
  }

  return false
}

function resolveMedicationName(
  concept: FHIRCodeableConcept | undefined,
  reference: { reference?: string; display?: string } | undefined,
  resourceIndex: Map<string, FHIRResource & Record<string, unknown>>
): string | null {
  // Try medicationCodeableConcept first
  if (concept) {
    const name = concept.text || concept.coding?.[0]?.display
    if (name) return cleanMedicationName(name)
  }

  // Try medicationReference
  if (reference) {
    if (reference.display) return cleanMedicationName(reference.display)
    if (reference.reference) {
      const resolved = resourceIndex.get(reference.reference)
      if (resolved) {
        const medConcept = (resolved as Record<string, unknown>).code as FHIRCodeableConcept | undefined
        const name = medConcept?.text || medConcept?.coding?.[0]?.display
        if (name) return cleanMedicationName(name)
      }
    }
  }

  return null
}

function cleanMedicationName(name: string): string {
  // Strip trailing dosage info often included in Synthea names
  // e.g. "Lisinopril 10 MG Oral Tablet" → "Lisinopril"
  const match = name.match(/^([A-Za-z][A-Za-z'-]+)/u)
  if (match) {
    // But keep multi-word names like "Acetaminophen" or "Sodium Chloride"
    const words = name.split(/\s+/)
    const cleaned: string[] = []
    for (const word of words) {
      // Stop at dosage numbers or units
      if (/^\d/.test(word) || /^(mg|ml|mcg|ug|units?|tablet|capsule|oral|injection)$/i.test(word)) {
        break
      }
      cleaned.push(word)
    }
    if (cleaned.length > 0) return cleaned.join(' ')
  }
  return name
}

function extractDose(dosage: { text?: string; doseAndRate?: { doseQuantity?: { value?: number; unit?: string } }[] } | undefined): string {
  if (!dosage) return 'Unspecified'

  // Try structured dose
  const doseQuantity = dosage.doseAndRate?.[0]?.doseQuantity
  if (doseQuantity?.value != null) {
    const unit = doseQuantity.unit || 'mg'
    return `${doseQuantity.value}${unit}`
  }

  // Try text
  if (dosage.text) {
    const doseMatch = dosage.text.match(/(\d+\.?\d*)\s*(mg|mcg|ml|g|units?|iu)/i)
    if (doseMatch) return `${doseMatch[1]}${doseMatch[2].toLowerCase()}`
    return dosage.text.split(/[,;]/)[0].trim() || 'Unspecified'
  }

  return 'Unspecified'
}

function extractFrequency(dosage: { text?: string; timing?: { repeat?: { frequency?: number; period?: number; periodUnit?: string } } } | undefined): string {
  if (!dosage) return 'as directed'

  const repeat = dosage.timing?.repeat
  if (repeat?.frequency && repeat?.period && repeat?.periodUnit) {
    const freq = repeat.frequency
    const period = repeat.period
    const unit = periodUnitLabel(repeat.periodUnit, period)
    if (freq === 1 && period === 1) return `once ${unit}`
    if (freq === 2 && period === 1) return `twice ${unit}`
    return `${freq} times per ${period > 1 ? `${period} ` : ''}${unit}`
  }

  if (dosage.text) {
    const lower = dosage.text.toLowerCase()
    if (lower.includes('once daily') || lower.includes('qd')) return 'once daily'
    if (lower.includes('twice daily') || lower.includes('bid')) return 'twice daily'
    if (lower.includes('three times') || lower.includes('tid')) return 'three times daily'
    if (lower.includes('every 4 hours') || lower.includes('q4h')) return 'every 4 hours'
    if (lower.includes('every 6 hours') || lower.includes('q6h')) return 'every 6 hours'
    if (lower.includes('every 8 hours') || lower.includes('q8h')) return 'every 8 hours'
    if (lower.includes('every 12 hours') || lower.includes('q12h')) return 'every 12 hours'
    if (lower.includes('as needed') || lower.includes('prn')) return 'as needed'
    if (lower.includes('weekly')) return 'weekly'
    if (lower.includes('monthly')) return 'monthly'
  }

  return 'as directed'
}

function extractRoute(dosage: { route?: FHIRCodeableConcept } | undefined): string {
  if (!dosage?.route) return 'Oral'
  const text = dosage.route.text || dosage.route.coding?.[0]?.display || ''
  if (!text) return 'Oral'
  const lower = text.toLowerCase()
  if (lower.includes('oral')) return 'Oral'
  if (lower.includes('intraven') || lower.includes('iv')) return 'IV'
  if (lower.includes('subcutan')) return 'Subcutaneous'
  if (lower.includes('topical')) return 'Topical'
  if (lower.includes('inhal')) return 'Inhalation'
  return text
}

function periodUnitLabel(unit: string, period: number): string {
  const labels: Record<string, string> = {
    s: 'second',
    min: 'minute',
    h: 'hour',
    d: 'daily',
    wk: 'weekly',
    mo: 'monthly',
    a: 'yearly',
  }
  const label = labels[unit] || unit
  if (period === 1 && (unit === 'd' || unit === 'wk' || unit === 'mo' || unit === 'a')) {
    return label
  }
  return `per ${label}`
}

/**
 * FHIR (Fast Healthcare Interoperability Resources) Utilities
 * Implements HL7 FHIR R4 data structures and conversion functions
 * https://www.hl7.org/fhir/
 */

import type { Medication, Patient, LabResult, Condition } from '@/types'

// ============================================
// FHIR Resource Types
// ============================================

export interface FHIRResource {
  resourceType: string
  id?: string
  meta?: {
    versionId?: string
    lastUpdated?: string
    profile?: string[]
  }
}

export interface FHIRPatient extends FHIRResource {
  resourceType: 'Patient'
  identifier?: FHIRIdentifier[]
  active?: boolean
  name?: FHIRHumanName[]
  telecom?: FHIRContactPoint[]
  gender?: 'male' | 'female' | 'other' | 'unknown'
  birthDate?: string
  address?: FHIRAddress[]
}

export interface FHIRMedicationRequest extends FHIRResource {
  resourceType: 'MedicationRequest'
  status: 'active' | 'on-hold' | 'cancelled' | 'completed' | 'entered-in-error' | 'stopped' | 'draft' | 'unknown'
  intent: 'proposal' | 'plan' | 'order' | 'original-order' | 'reflex-order' | 'filler-order' | 'instance-order' | 'option'
  medicationCodeableConcept?: FHIRCodeableConcept
  medicationReference?: FHIRReference
  subject: FHIRReference
  authoredOn?: string
  requester?: FHIRReference
  dosageInstruction?: FHIRDosage[]
}

export interface FHIRMedicationStatement extends FHIRResource {
  resourceType: 'MedicationStatement'
  status: 'active' | 'completed' | 'entered-in-error' | 'intended' | 'stopped' | 'on-hold' | 'unknown' | 'not-taken'
  medicationCodeableConcept?: FHIRCodeableConcept
  medicationReference?: FHIRReference
  subject: FHIRReference
  effectiveDateTime?: string
  effectivePeriod?: FHIRPeriod
  dateAsserted?: string
  informationSource?: FHIRReference
  dosage?: FHIRDosage[]
  note?: FHIRAnnotation[]
}

export interface FHIRObservation extends FHIRResource {
  resourceType: 'Observation'
  status: 'registered' | 'preliminary' | 'final' | 'amended' | 'corrected' | 'cancelled' | 'entered-in-error' | 'unknown'
  category?: FHIRCodeableConcept[]
  code: FHIRCodeableConcept
  subject?: FHIRReference
  effectiveDateTime?: string
  valueQuantity?: FHIRQuantity
  valueString?: string
  interpretation?: FHIRCodeableConcept[]
  referenceRange?: {
    low?: FHIRQuantity
    high?: FHIRQuantity
    text?: string
  }[]
}

export interface FHIRCondition extends FHIRResource {
  resourceType: 'Condition'
  clinicalStatus?: FHIRCodeableConcept
  verificationStatus?: FHIRCodeableConcept
  category?: FHIRCodeableConcept[]
  severity?: FHIRCodeableConcept
  code?: FHIRCodeableConcept
  subject: FHIRReference
  onsetDateTime?: string
  recordedDate?: string
}

export interface FHIRAllergyIntolerance extends FHIRResource {
  resourceType: 'AllergyIntolerance'
  clinicalStatus?: FHIRCodeableConcept
  verificationStatus?: FHIRCodeableConcept
  type?: 'allergy' | 'intolerance'
  category?: ('food' | 'medication' | 'environment' | 'biologic')[]
  criticality?: 'low' | 'high' | 'unable-to-assess'
  code?: FHIRCodeableConcept
  patient: FHIRReference
  reaction?: {
    substance?: FHIRCodeableConcept
    manifestation: FHIRCodeableConcept[]
    severity?: 'mild' | 'moderate' | 'severe'
  }[]
}

// ============================================
// FHIR Data Types
// ============================================

export interface FHIRIdentifier {
  use?: 'usual' | 'official' | 'temp' | 'secondary' | 'old'
  type?: FHIRCodeableConcept
  system?: string
  value?: string
}

export interface FHIRHumanName {
  use?: 'usual' | 'official' | 'temp' | 'nickname' | 'anonymous' | 'old' | 'maiden'
  text?: string
  family?: string
  given?: string[]
  prefix?: string[]
  suffix?: string[]
}

export interface FHIRContactPoint {
  system?: 'phone' | 'fax' | 'email' | 'pager' | 'url' | 'sms' | 'other'
  value?: string
  use?: 'home' | 'work' | 'temp' | 'old' | 'mobile'
}

export interface FHIRAddress {
  use?: 'home' | 'work' | 'temp' | 'old' | 'billing'
  type?: 'postal' | 'physical' | 'both'
  text?: string
  line?: string[]
  city?: string
  state?: string
  postalCode?: string
  country?: string
}

export interface FHIRCodeableConcept {
  coding?: FHIRCoding[]
  text?: string
}

export interface FHIRCoding {
  system?: string
  version?: string
  code?: string
  display?: string
}

export interface FHIRReference {
  reference?: string
  type?: string
  display?: string
}

export interface FHIRQuantity {
  value?: number
  comparator?: '<' | '<=' | '>=' | '>'
  unit?: string
  system?: string
  code?: string
}

export interface FHIRPeriod {
  start?: string
  end?: string
}

export interface FHIRDosage {
  sequence?: number
  text?: string
  timing?: {
    repeat?: {
      frequency?: number
      period?: number
      periodUnit?: 's' | 'min' | 'h' | 'd' | 'wk' | 'mo' | 'a'
    }
  }
  route?: FHIRCodeableConcept
  doseAndRate?: {
    doseQuantity?: FHIRQuantity
  }[]
}

export interface FHIRAnnotation {
  text: string
  time?: string
  authorString?: string
}

// ============================================
// Standard Code Systems
// ============================================

export const CODE_SYSTEMS = {
  RXNORM: 'http://www.nlm.nih.gov/research/umls/rxnorm',
  SNOMED: 'http://snomed.info/sct',
  LOINC: 'http://loinc.org',
  ICD10: 'http://hl7.org/fhir/sid/icd-10-cm',
  ICD10_PCS: 'http://www.cms.gov/Medicare/Coding/ICD10',
  NDC: 'http://hl7.org/fhir/sid/ndc',
  CVX: 'http://hl7.org/fhir/sid/cvx',
  CPT: 'http://www.ama-assn.org/go/cpt',
}

// ============================================
// Conversion Functions
// ============================================

/**
 * Convert internal Medication to FHIR MedicationStatement
 */
export function toFHIRMedicationStatement(
  medication: Medication,
  patientReference: string
): FHIRMedicationStatement {
  return {
    resourceType: 'MedicationStatement',
    id: medication.id,
    status: mapMedicationStatus(medication.status),
    medicationCodeableConcept: {
      coding: medication.rxcui ? [{
        system: CODE_SYSTEMS.RXNORM,
        code: medication.rxcui,
        display: medication.name,
      }] : undefined,
      text: medication.name,
    },
    subject: {
      reference: patientReference,
    },
    effectivePeriod: {
      start: medication.startDate,
      end: medication.endDate,
    },
    dosage: [{
      text: `${medication.dosage} ${medication.frequency}`,
      route: {
        coding: [{
          system: 'http://snomed.info/sct',
          display: medication.route,
        }],
        text: medication.route,
      },
    }],
    note: medication.instructions ? [{
      text: medication.instructions,
    }] : undefined,
  }
}

/**
 * Convert FHIR MedicationStatement to internal Medication
 */
export function fromFHIRMedicationStatement(
  fhir: FHIRMedicationStatement
): Medication {
  const rxnormCoding = fhir.medicationCodeableConcept?.coding?.find(
    c => c.system === CODE_SYSTEMS.RXNORM
  )
  
  return {
    id: fhir.id || crypto.randomUUID(),
    rxcui: rxnormCoding?.code,
    name: fhir.medicationCodeableConcept?.text || rxnormCoding?.display || 'Unknown',
    dosage: fhir.dosage?.[0]?.text?.split(' ')[0] || '',
    frequency: fhir.dosage?.[0]?.text?.split(' ').slice(1).join(' ') || '',
    route: (fhir.dosage?.[0]?.route?.text as Medication['route']) || 'oral',
    startDate: fhir.effectivePeriod?.start || fhir.effectiveDateTime || new Date().toISOString(),
    endDate: fhir.effectivePeriod?.end,
    status: mapFHIRMedicationStatus(fhir.status),
    source: 'outpatient',
    instructions: fhir.note?.[0]?.text,
  }
}

/**
 * Convert internal LabResult to FHIR Observation
 */
export function toFHIRObservation(
  lab: LabResult,
  patientReference: string
): FHIRObservation {
  return {
    resourceType: 'Observation',
    id: lab.id,
    status: 'final',
    category: [{
      coding: [{
        system: 'http://terminology.hl7.org/CodeSystem/observation-category',
        code: 'laboratory',
        display: 'Laboratory',
      }],
    }],
    code: {
      coding: [{
        system: CODE_SYSTEMS.LOINC,
        code: lab.code,
        display: lab.name,
      }],
      text: lab.name,
    },
    subject: {
      reference: patientReference,
    },
    effectiveDateTime: lab.collectedAt,
    valueQuantity: {
      value: lab.value,
      unit: lab.unit,
      system: 'http://unitsofmeasure.org',
    },
    interpretation: [{
      coding: [{
        system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
        code: mapLabStatusToInterpretation(lab.status),
        display: lab.status,
      }],
    }],
    referenceRange: [{
      low: { value: lab.referenceRange.low, unit: lab.unit },
      high: { value: lab.referenceRange.high, unit: lab.unit },
    }],
  }
}

/**
 * Convert internal Patient to FHIR Patient
 */
export function toFHIRPatient(patient: Patient): FHIRPatient {
  return {
    resourceType: 'Patient',
    id: patient.id,
    identifier: [{
      use: 'usual',
      type: {
        coding: [{
          system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
          code: 'MR',
          display: 'Medical Record Number',
        }],
      },
      value: patient.mrn,
    }],
    active: true,
    name: [{
      use: 'official',
      text: patient.name,
    }],
    gender: patient.gender,
    birthDate: patient.dateOfBirth,
  }
}

/**
 * Convert internal Condition to FHIR Condition
 */
export function toFHIRCondition(
  condition: Condition,
  patientReference: string
): FHIRCondition {
  const isICD10 = condition.code.match(/^[A-Z]\d/)
  
  return {
    resourceType: 'Condition',
    id: condition.id,
    clinicalStatus: {
      coding: [{
        system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
        code: condition.clinicalStatus,
        display: condition.clinicalStatus,
      }],
    },
    code: {
      coding: [{
        system: isICD10 ? CODE_SYSTEMS.ICD10 : CODE_SYSTEMS.SNOMED,
        code: condition.code,
        display: condition.display,
      }],
      text: condition.display,
    },
    subject: {
      reference: patientReference,
    },
    onsetDateTime: condition.onsetDate,
  }
}

// ============================================
// Helper Functions
// ============================================

function mapMedicationStatus(status: Medication['status']): FHIRMedicationStatement['status'] {
  const mapping: Record<Medication['status'], FHIRMedicationStatement['status']> = {
    active: 'active',
    completed: 'completed',
    stopped: 'stopped',
    'on-hold': 'on-hold',
  }
  return mapping[status] || 'unknown'
}

function mapFHIRMedicationStatus(status: FHIRMedicationStatement['status']): Medication['status'] {
  const mapping: Record<FHIRMedicationStatement['status'], Medication['status']> = {
    active: 'active',
    completed: 'completed',
    'entered-in-error': 'stopped',
    intended: 'active',
    stopped: 'stopped',
    'on-hold': 'on-hold',
    unknown: 'active',
    'not-taken': 'stopped',
  }
  return mapping[status] || 'active'
}

function mapLabStatusToInterpretation(status: LabResult['status']): string {
  const mapping: Record<LabResult['status'], string> = {
    normal: 'N',
    low: 'L',
    high: 'H',
    'critical-low': 'LL',
    'critical-high': 'HH',
  }
  return mapping[status] || 'N'
}

/**
 * Create a FHIR Bundle from multiple resources
 */
export function createFHIRBundle(
  resources: FHIRResource[],
  type: 'document' | 'collection' | 'transaction' = 'collection'
): FHIRResource {
  return {
    resourceType: 'Bundle',
    id: crypto.randomUUID(),
    meta: {
      lastUpdated: new Date().toISOString(),
    },
    type,
    entry: resources.map(resource => ({
      resource,
      fullUrl: `urn:uuid:${resource.id || crypto.randomUUID()}`,
    })),
  } as FHIRResource
}

/**
 * Common LOINC codes for lab tests
 */
export const COMMON_LOINC_CODES = {
  creatinine: '2160-0',
  eGFR: '33914-3',
  potassium: '2823-3',
  sodium: '2951-2',
  glucose: '2339-0',
  hemoglobinA1c: '4548-4',
  INR: '6301-6',
  PT: '5902-2',
  PTT: '3173-2',
  WBC: '6690-2',
  RBC: '789-8',
  hemoglobin: '718-7',
  hematocrit: '4544-3',
  platelets: '777-3',
  ALT: '1742-6',
  AST: '1920-8',
  bilirubin: '1975-2',
  albumin: '1751-7',
  BUN: '3094-0',
  cholesterol: '2093-3',
  LDL: '2089-1',
  HDL: '2085-9',
  triglycerides: '2571-8',
  TSH: '3016-3',
}

// FHIR-compliant types for medication reconciliation

export interface Patient {
  id: string
  name: string
  dateOfBirth: string
  gender: 'male' | 'female' | 'other'
  mrn: string // Medical Record Number
  allergies: Allergy[]
  conditions: Condition[]
}

export interface Allergy {
  id: string
  substance: string
  reaction: string
  severity: 'mild' | 'moderate' | 'severe'
  criticality: 'low' | 'high' | 'unable-to-assess'
}

export interface Condition {
  id: string
  code: string // ICD-10 or SNOMED
  display: string
  clinicalStatus: 'active' | 'recurrence' | 'relapse' | 'inactive' | 'remission' | 'resolved'
  onsetDate?: string
}

export interface Medication {
  id: string
  rxcui?: string // RxNorm Concept Unique Identifier
  name: string
  genericName?: string
  brandName?: string
  dosage: string
  frequency: string
  route: 'oral' | 'intravenous' | 'subcutaneous' | 'topical' | 'inhalation' | 'other'
  prescriber?: string
  startDate: string
  endDate?: string
  status: 'active' | 'completed' | 'stopped' | 'on-hold'
  source: 'discharge' | 'admission' | 'outpatient' | 'self-reported'
  instructions?: string
}

export interface ClinicalCitation {
  id: string
  title: string
  summary: string
  source: 'OpenEvidence' | 'PubMed' | 'DailyMed' | 'FDA' | 'ClinicalTrials'
  url: string
  publicationDate?: string
  evidenceLevel: 'high' | 'moderate' | 'low'
  relevanceScore: number
  citation?: string
}

export interface DrugInteraction {
  id: string
  drug1: Medication
  drug2: Medication
  severity: 'critical' | 'major' | 'moderate' | 'minor'
  description: string
  mechanism?: string
  clinicalEffects: string[]
  management: string
  evidenceLevel: 'established' | 'theoretical' | 'case-report'
  source?: string
  citations?: ClinicalCitation[]
  evidenceSummary?: string
}

export interface ReconciliationResult {
  id: string
  patientId: string
  timestamp: string
  status: 'pending' | 'in-review' | 'approved' | 'rejected'
  dischargeMedications: Medication[]
  previousMedications: Medication[]
  reconciledMedications: Medication[]
  interactions: DrugInteraction[]
  duplicates: MedicationDuplicate[]
  discrepancies: MedicationDiscrepancy[]
  aiAnalysis: AIAnalysis
  reviewer?: string
  reviewerNotes?: string
}

export interface MedicationDuplicate {
  id: string
  medications: Medication[]
  type: 'exact' | 'therapeutic' | 'brand-generic'
  recommendation: string
}

export interface MedicationDiscrepancy {
  id: string
  medication: Medication
  type: 'dose-change' | 'frequency-change' | 'missing' | 'new' | 'stopped'
  previousValue?: string
  currentValue?: string
  recommendation: string
  requiresAttention: boolean
}

export interface AIAnalysis {
  summary: string
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  riskScore: number
  keyFindings: string[]
  recommendations: string[]
  reasoning: string
  confidence: number
}

export interface LabResult {
  id: string
  code: string // LOINC code
  name: string
  value: number
  unit: string
  referenceRange: {
    low: number
    high: number
  }
  status: 'normal' | 'low' | 'high' | 'critical-low' | 'critical-high'
  collectedAt: string
  source: string
}

export interface DischargePackage {
  patient: Patient
  dischargeSummary: string
  dischargeMedications: Medication[]
  previousMedications: Medication[]
  labResults: LabResult[]
  dischargingHospital: string
  receivingProvider?: string
  dischargeDate: string
  diagnoses: string[]
}

// Knowledge Graph Types
export interface KnowledgeGraphNode {
  id: string
  type: 'medication' | 'condition' | 'lab' | 'gene' | 'enzyme' | 'symptom'
  properties: Record<string, unknown>
}

export interface KnowledgeGraphEdge {
  id: string
  source: string
  target: string
  type: 'interacts_with' | 'treats' | 'causes' | 'metabolized_by' | 'inhibits' | 'induces' | 'contraindicated_for'
  properties: Record<string, unknown>
}

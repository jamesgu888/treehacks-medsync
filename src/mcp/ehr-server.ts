/**
 * EHR Integration MCP Server
 * 
 * Provides tools for accessing patient data from Electronic Health Records.
 * In production, this would connect to Epic, Cerner, or other EHR systems via FHIR.
 */

import type { MCPTool } from './index'

export interface EHRContext {
  patientId?: string
  ehrSystem?: 'epic' | 'cerner' | 'allscripts'
}

// Mock patient database (in production, this would be FHIR API calls)
const MOCK_PATIENTS: Record<string, {
  id: string
  name: string
  dob: string
  gender: string
  mrn: string
  allergies: Array<{ substance: string; reaction: string; severity: string }>
  conditions: Array<{ code: string; display: string; status: string }>
  medications: Array<{ name: string; dose: string; frequency: string; status: string }>
  labs: Array<{ code: string; name: string; value: number; unit: string; date: string }>
}> = {
  'pt-001': {
    id: 'pt-001',
    name: 'Robert Johnson',
    dob: '1952-03-15',
    gender: 'male',
    mrn: '78432',
    allergies: [
      { substance: 'Penicillin', reaction: 'Anaphylaxis', severity: 'severe' },
      { substance: 'Sulfa', reaction: 'Rash', severity: 'moderate' },
    ],
    conditions: [
      { code: 'I48.91', display: 'Atrial Fibrillation', status: 'active' },
      { code: 'I10', display: 'Hypertension', status: 'active' },
      { code: 'E11.9', display: 'Type 2 Diabetes', status: 'active' },
      { code: 'N18.3', display: 'CKD Stage 3', status: 'active' },
      { code: 'I50.9', display: 'Heart Failure', status: 'active' },
    ],
    medications: [
      { name: 'Metoprolol', dose: '25mg', frequency: 'BID', status: 'active' },
      { name: 'Lisinopril', dose: '5mg', frequency: 'daily', status: 'active' },
      { name: 'Metformin', dose: '500mg', frequency: 'BID', status: 'active' },
      { name: 'Sertraline', dose: '50mg', frequency: 'daily', status: 'active' },
      { name: 'Omeprazole', dose: '20mg', frequency: 'daily', status: 'active' },
    ],
    labs: [
      { code: '2160-0', name: 'Creatinine', value: 1.8, unit: 'mg/dL', date: '2026-02-10' },
      { code: '6299-2', name: 'eGFR', value: 38, unit: 'mL/min', date: '2026-02-10' },
      { code: '2823-3', name: 'Potassium', value: 4.8, unit: 'mEq/L', date: '2026-02-10' },
      { code: '5902-2', name: 'INR', value: 1.2, unit: '', date: '2026-02-10' },
    ],
  },
}

export const ehrTools: MCPTool[] = [
  {
    name: 'get_patient',
    description: 'Retrieve patient demographics and basic information',
    inputSchema: {
      type: 'object',
      properties: {
        patient_id: {
          type: 'string',
          description: 'The patient ID or MRN',
        },
      },
      required: ['patient_id'],
    },
    handler: async (params) => {
      const patientId = params.patient_id as string
      const patient = MOCK_PATIENTS[patientId]
      
      if (!patient) {
        throw new Error(`Patient not found: ${patientId}`)
      }
      
      return {
        id: patient.id,
        name: patient.name,
        dateOfBirth: patient.dob,
        gender: patient.gender,
        mrn: patient.mrn,
        resourceType: 'Patient',
      }
    },
  },
  
  {
    name: 'get_medications',
    description: 'Get the current medication list for a patient',
    inputSchema: {
      type: 'object',
      properties: {
        patient_id: {
          type: 'string',
          description: 'The patient ID',
        },
        status: {
          type: 'string',
          description: 'Filter by medication status',
          enum: ['active', 'completed', 'stopped', 'all'],
        },
      },
      required: ['patient_id'],
    },
    handler: async (params) => {
      const patientId = params.patient_id as string
      const status = params.status as string || 'active'
      const patient = MOCK_PATIENTS[patientId]
      
      if (!patient) {
        throw new Error(`Patient not found: ${patientId}`)
      }
      
      let medications = patient.medications
      if (status !== 'all') {
        medications = medications.filter(m => m.status === status)
      }
      
      return {
        resourceType: 'Bundle',
        total: medications.length,
        entry: medications.map(m => ({
          resource: {
            resourceType: 'MedicationStatement',
            medicationCodeableConcept: { text: m.name },
            dosage: [{ text: `${m.dose} ${m.frequency}` }],
            status: m.status,
          },
        })),
      }
    },
  },
  
  {
    name: 'get_allergies',
    description: 'Get the allergy list for a patient',
    inputSchema: {
      type: 'object',
      properties: {
        patient_id: {
          type: 'string',
          description: 'The patient ID',
        },
      },
      required: ['patient_id'],
    },
    handler: async (params) => {
      const patientId = params.patient_id as string
      const patient = MOCK_PATIENTS[patientId]
      
      if (!patient) {
        throw new Error(`Patient not found: ${patientId}`)
      }
      
      return {
        resourceType: 'Bundle',
        total: patient.allergies.length,
        entry: patient.allergies.map(a => ({
          resource: {
            resourceType: 'AllergyIntolerance',
            code: { text: a.substance },
            reaction: [{ manifestation: [{ text: a.reaction }] }],
            criticality: a.severity === 'severe' ? 'high' : 'low',
          },
        })),
      }
    },
  },
  
  {
    name: 'get_conditions',
    description: 'Get the problem list / active conditions for a patient',
    inputSchema: {
      type: 'object',
      properties: {
        patient_id: {
          type: 'string',
          description: 'The patient ID',
        },
        status: {
          type: 'string',
          description: 'Filter by clinical status',
          enum: ['active', 'resolved', 'all'],
        },
      },
      required: ['patient_id'],
    },
    handler: async (params) => {
      const patientId = params.patient_id as string
      const status = params.status as string || 'active'
      const patient = MOCK_PATIENTS[patientId]
      
      if (!patient) {
        throw new Error(`Patient not found: ${patientId}`)
      }
      
      let conditions = patient.conditions
      if (status !== 'all') {
        conditions = conditions.filter(c => c.status === status)
      }
      
      return {
        resourceType: 'Bundle',
        total: conditions.length,
        entry: conditions.map(c => ({
          resource: {
            resourceType: 'Condition',
            code: { 
              coding: [{ system: 'http://hl7.org/fhir/sid/icd-10', code: c.code }],
              text: c.display,
            },
            clinicalStatus: { coding: [{ code: c.status }] },
          },
        })),
      }
    },
  },
  
  {
    name: 'get_labs',
    description: 'Get recent laboratory results for a patient',
    inputSchema: {
      type: 'object',
      properties: {
        patient_id: {
          type: 'string',
          description: 'The patient ID',
        },
        codes: {
          type: 'string',
          description: 'Comma-separated LOINC codes to filter by',
        },
        days: {
          type: 'string',
          description: 'Number of days to look back (default: 30)',
        },
      },
      required: ['patient_id'],
    },
    handler: async (params) => {
      const patientId = params.patient_id as string
      const patient = MOCK_PATIENTS[patientId]
      
      if (!patient) {
        throw new Error(`Patient not found: ${patientId}`)
      }
      
      return {
        resourceType: 'Bundle',
        total: patient.labs.length,
        entry: patient.labs.map(l => ({
          resource: {
            resourceType: 'Observation',
            code: {
              coding: [{ system: 'http://loinc.org', code: l.code }],
              text: l.name,
            },
            valueQuantity: { value: l.value, unit: l.unit },
            effectiveDateTime: l.date,
          },
        })),
      }
    },
  },
]

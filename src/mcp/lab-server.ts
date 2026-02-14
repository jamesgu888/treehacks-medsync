/**
 * Lab Normalization MCP Server
 * 
 * Provides tools for normalizing laboratory values to LOINC codes
 * and interpreting results with age/sex-specific reference ranges.
 */

import type { MCPTool } from './index'

export interface LabContext {
  patientAge?: number
  patientSex?: 'male' | 'female'
}

// LOINC code mappings
const LOINC_MAPPINGS: Record<string, {
  code: string
  name: string
  unit: string
  referenceRanges: {
    default: { low: number; high: number }
    male?: { low: number; high: number }
    female?: { low: number; high: number }
    pediatric?: { low: number; high: number }
    geriatric?: { low: number; high: number }
  }
}> = {
  'creatinine': {
    code: '2160-0',
    name: 'Creatinine',
    unit: 'mg/dL',
    referenceRanges: {
      default: { low: 0.7, high: 1.3 },
      male: { low: 0.7, high: 1.3 },
      female: { low: 0.6, high: 1.1 },
    },
  },
  'egfr': {
    code: '6299-2',
    name: 'Estimated GFR',
    unit: 'mL/min/1.73m2',
    referenceRanges: {
      default: { low: 60, high: 120 },
      geriatric: { low: 45, high: 90 },
    },
  },
  'potassium': {
    code: '2823-3',
    name: 'Potassium',
    unit: 'mEq/L',
    referenceRanges: {
      default: { low: 3.5, high: 5.0 },
    },
  },
  'sodium': {
    code: '2951-2',
    name: 'Sodium',
    unit: 'mEq/L',
    referenceRanges: {
      default: { low: 136, high: 145 },
    },
  },
  'inr': {
    code: '5902-2',
    name: 'INR',
    unit: '',
    referenceRanges: {
      default: { low: 0.8, high: 1.2 },
    },
  },
  'inr_therapeutic': {
    code: '5902-2',
    name: 'INR (Therapeutic)',
    unit: '',
    referenceRanges: {
      default: { low: 2.0, high: 3.0 },
    },
  },
  'hemoglobin': {
    code: '718-7',
    name: 'Hemoglobin',
    unit: 'g/dL',
    referenceRanges: {
      default: { low: 12.0, high: 17.5 },
      male: { low: 13.5, high: 17.5 },
      female: { low: 12.0, high: 16.0 },
    },
  },
  'hba1c': {
    code: '4548-4',
    name: 'Hemoglobin A1c',
    unit: '%',
    referenceRanges: {
      default: { low: 4.0, high: 5.6 },
    },
  },
  'glucose': {
    code: '2345-7',
    name: 'Glucose',
    unit: 'mg/dL',
    referenceRanges: {
      default: { low: 70, high: 100 },
    },
  },
  'alt': {
    code: '1742-6',
    name: 'ALT',
    unit: 'U/L',
    referenceRanges: {
      default: { low: 7, high: 56 },
    },
  },
  'ast': {
    code: '1920-8',
    name: 'AST',
    unit: 'U/L',
    referenceRanges: {
      default: { low: 10, high: 40 },
    },
  },
  'bun': {
    code: '3094-0',
    name: 'Blood Urea Nitrogen',
    unit: 'mg/dL',
    referenceRanges: {
      default: { low: 7, high: 20 },
    },
  },
  'tsh': {
    code: '3016-3',
    name: 'TSH',
    unit: 'mIU/L',
    referenceRanges: {
      default: { low: 0.4, high: 4.0 },
    },
  },
  'wbc': {
    code: '6690-2',
    name: 'White Blood Cell Count',
    unit: 'x10^9/L',
    referenceRanges: {
      default: { low: 4.5, high: 11.0 },
    },
  },
  'platelets': {
    code: '777-3',
    name: 'Platelet Count',
    unit: 'x10^9/L',
    referenceRanges: {
      default: { low: 150, high: 400 },
    },
  },
}

// Unit conversions
const UNIT_CONVERSIONS: Record<string, { to: string; factor: number }[]> = {
  'mg/dl': [{ to: 'mmol/l', factor: 0.0555 }], // glucose
  'g/dl': [{ to: 'g/l', factor: 10 }],
  'meq/l': [{ to: 'mmol/l', factor: 1 }],
}

export const labTools: MCPTool[] = [
  {
    name: 'normalize_lab',
    description: 'Normalize a lab result to LOINC code and standard units',
    inputSchema: {
      type: 'object',
      properties: {
        test_name: {
          type: 'string',
          description: 'Name of the lab test',
        },
        value: {
          type: 'string',
          description: 'Numeric value of the result',
        },
        unit: {
          type: 'string',
          description: 'Unit of measurement',
        },
      },
      required: ['test_name', 'value'],
    },
    handler: async (params) => {
      const testName = (params.test_name as string).toLowerCase().replace(/\s+/g, '')
      const value = parseFloat(params.value as string)
      const inputUnit = params.unit as string | undefined
      
      // Find matching LOINC mapping
      const mapping = LOINC_MAPPINGS[testName] || 
        Object.values(LOINC_MAPPINGS).find(m => 
          m.name.toLowerCase().replace(/\s+/g, '').includes(testName)
        )
      
      if (!mapping) {
        return {
          normalized: false,
          error: `Unknown lab test: ${params.test_name}`,
          suggestion: 'Available tests: ' + Object.keys(LOINC_MAPPINGS).join(', '),
        }
      }
      
      return {
        normalized: true,
        loincCode: mapping.code,
        standardName: mapping.name,
        value,
        standardUnit: mapping.unit,
        inputUnit: inputUnit || mapping.unit,
        needsConversion: inputUnit && inputUnit.toLowerCase() !== mapping.unit.toLowerCase(),
      }
    },
  },
  
  {
    name: 'interpret_lab',
    description: 'Interpret a lab result with clinical context',
    inputSchema: {
      type: 'object',
      properties: {
        test_name: {
          type: 'string',
          description: 'Name of the lab test',
        },
        value: {
          type: 'string',
          description: 'Numeric value',
        },
        patient_age: {
          type: 'string',
          description: 'Patient age in years',
        },
        patient_sex: {
          type: 'string',
          description: 'Patient sex',
          enum: ['male', 'female'],
        },
        context: {
          type: 'string',
          description: 'Clinical context (e.g., "on warfarin")',
        },
      },
      required: ['test_name', 'value'],
    },
    handler: async (params) => {
      const testName = (params.test_name as string).toLowerCase().replace(/\s+/g, '')
      const value = parseFloat(params.value as string)
      const age = params.patient_age ? parseInt(params.patient_age as string) : undefined
      const sex = params.patient_sex as 'male' | 'female' | undefined
      const context = params.context as string | undefined
      
      // Handle INR therapeutic vs normal
      let lookupName = testName
      if (testName === 'inr' && context?.toLowerCase().includes('warfarin')) {
        lookupName = 'inr_therapeutic'
      }
      
      const mapping = LOINC_MAPPINGS[lookupName] || LOINC_MAPPINGS[testName]
      
      if (!mapping) {
        return {
          interpreted: false,
          error: `Unknown lab test: ${params.test_name}`,
        }
      }
      
      // Get appropriate reference range
      let refRange = mapping.referenceRanges.default
      
      if (sex && mapping.referenceRanges[sex]) {
        refRange = mapping.referenceRanges[sex]!
      } else if (age && age >= 65 && mapping.referenceRanges.geriatric) {
        refRange = mapping.referenceRanges.geriatric
      } else if (age && age < 18 && mapping.referenceRanges.pediatric) {
        refRange = mapping.referenceRanges.pediatric
      }
      
      // Determine status
      let status: 'normal' | 'low' | 'high' | 'critical-low' | 'critical-high'
      let clinicalSignificance: string
      
      if (value < refRange.low) {
        if (value < refRange.low * 0.7) {
          status = 'critical-low'
          clinicalSignificance = 'Critically low - immediate attention may be required'
        } else {
          status = 'low'
          clinicalSignificance = 'Below normal range - may require follow-up'
        }
      } else if (value > refRange.high) {
        if (value > refRange.high * 1.5) {
          status = 'critical-high'
          clinicalSignificance = 'Critically high - immediate attention may be required'
        } else {
          status = 'high'
          clinicalSignificance = 'Above normal range - may require follow-up'
        }
      } else {
        status = 'normal'
        clinicalSignificance = 'Within normal limits'
      }
      
      return {
        interpreted: true,
        test: mapping.name,
        loincCode: mapping.code,
        value,
        unit: mapping.unit,
        referenceRange: {
          low: refRange.low,
          high: refRange.high,
          population: sex || (age && age >= 65 ? 'geriatric' : 'default'),
        },
        status,
        clinicalSignificance,
        percentOfNormal: Math.round((value / ((refRange.low + refRange.high) / 2)) * 100),
      }
    },
  },
  
  {
    name: 'get_reference_range',
    description: 'Get reference range for a lab test with patient demographics',
    inputSchema: {
      type: 'object',
      properties: {
        test_name: {
          type: 'string',
          description: 'Name of the lab test',
        },
        patient_age: {
          type: 'string',
          description: 'Patient age in years',
        },
        patient_sex: {
          type: 'string',
          description: 'Patient sex',
          enum: ['male', 'female'],
        },
      },
      required: ['test_name'],
    },
    handler: async (params) => {
      const testName = (params.test_name as string).toLowerCase().replace(/\s+/g, '')
      const age = params.patient_age ? parseInt(params.patient_age as string) : undefined
      const sex = params.patient_sex as 'male' | 'female' | undefined
      
      const mapping = LOINC_MAPPINGS[testName]
      
      if (!mapping) {
        return {
          found: false,
          error: `Unknown lab test: ${params.test_name}`,
          availableTests: Object.keys(LOINC_MAPPINGS),
        }
      }
      
      // Get appropriate reference range
      let refRange = mapping.referenceRanges.default
      let population = 'default'
      
      if (sex && mapping.referenceRanges[sex]) {
        refRange = mapping.referenceRanges[sex]!
        population = sex
      } else if (age && age >= 65 && mapping.referenceRanges.geriatric) {
        refRange = mapping.referenceRanges.geriatric
        population = 'geriatric'
      } else if (age && age < 18 && mapping.referenceRanges.pediatric) {
        refRange = mapping.referenceRanges.pediatric
        population = 'pediatric'
      }
      
      return {
        found: true,
        test: mapping.name,
        loincCode: mapping.code,
        unit: mapping.unit,
        referenceRange: {
          low: refRange.low,
          high: refRange.high,
        },
        population,
        hasAgeSpecificRange: !!mapping.referenceRanges.geriatric || !!mapping.referenceRanges.pediatric,
        hasSexSpecificRange: !!mapping.referenceRanges.male || !!mapping.referenceRanges.female,
      }
    },
  },
  
  {
    name: 'calculate_egfr',
    description: 'Calculate estimated GFR using CKD-EPI equation',
    inputSchema: {
      type: 'object',
      properties: {
        creatinine: {
          type: 'string',
          description: 'Serum creatinine in mg/dL',
        },
        age: {
          type: 'string',
          description: 'Patient age in years',
        },
        sex: {
          type: 'string',
          description: 'Patient sex',
          enum: ['male', 'female'],
        },
      },
      required: ['creatinine', 'age', 'sex'],
    },
    handler: async (params) => {
      const scr = parseFloat(params.creatinine as string)
      const age = parseInt(params.age as string)
      const sex = params.sex as 'male' | 'female'
      
      // CKD-EPI equation (2021 race-free version)
      const isFemale = sex === 'female'
      const kappa = isFemale ? 0.7 : 0.9
      const alpha = isFemale ? -0.241 : -0.302
      const sexMultiplier = isFemale ? 1.012 : 1.0
      
      const scrKappa = scr / kappa
      const minScrKappa = Math.min(scrKappa, 1)
      const maxScrKappa = Math.max(scrKappa, 1)
      
      const egfr = 142 * Math.pow(minScrKappa, alpha) * Math.pow(maxScrKappa, -1.200) * Math.pow(0.9938, age) * sexMultiplier
      
      // Determine CKD stage
      let ckdStage: string
      if (egfr >= 90) ckdStage = 'G1 (Normal or high)'
      else if (egfr >= 60) ckdStage = 'G2 (Mildly decreased)'
      else if (egfr >= 45) ckdStage = 'G3a (Mild to moderately decreased)'
      else if (egfr >= 30) ckdStage = 'G3b (Moderately to severely decreased)'
      else if (egfr >= 15) ckdStage = 'G4 (Severely decreased)'
      else ckdStage = 'G5 (Kidney failure)'
      
      return {
        calculated: true,
        egfr: Math.round(egfr),
        unit: 'mL/min/1.73m2',
        inputs: { creatinine: scr, age, sex },
        ckdStage,
        interpretation: egfr >= 60 
          ? 'Normal kidney function' 
          : 'Reduced kidney function - review medications metabolized renally',
      }
    },
  },
]

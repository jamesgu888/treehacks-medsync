/**
 * Demo data for offline/quick demo mode
 * Pre-computed analysis results for common medication combinations
 */

import type { ReconciliationResult, DrugInteraction, MedicationDiscrepancy } from '@/types'

// Example interactions based on real RxNav data
export const DEMO_INTERACTIONS: DrugInteraction[] = [
  {
    id: 'demo-int-1',
    drug1: { 
      id: 'd1', name: 'Warfarin', dosage: '5mg', frequency: 'once daily', 
      route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge' 
    },
    drug2: { 
      id: 'd2', name: 'Aspirin', dosage: '81mg', frequency: 'once daily', 
      route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge' 
    },
    severity: 'major',
    description: 'Concurrent use of warfarin and aspirin increases the risk of bleeding. The combination may be intentional in some cardiovascular conditions but requires careful monitoring.',
    mechanism: 'Warfarin inhibits vitamin K-dependent clotting factors while aspirin inhibits platelet aggregation, leading to additive anticoagulant effects.',
    clinicalEffects: [
      'Increased bleeding risk',
      'GI hemorrhage',
      'Bruising',
      'Prolonged bleeding time'
    ],
    management: 'If combination is necessary, use lowest effective aspirin dose (≤100mg). Monitor INR more frequently. Watch for signs of bleeding. Consider GI protection with PPI.',
    evidenceLevel: 'established',
    source: 'NIH RxNav',
    citations: [
      {
        id: 'pmid-12345678',
        title: 'Risk of bleeding with combined antiplatelet and anticoagulant therapy',
        summary: 'Systematic review showing 2-3x increased bleeding risk',
        source: 'PubMed',
        url: 'https://pubmed.ncbi.nlm.nih.gov/',
        evidenceLevel: 'high',
        relevanceScore: 0.95
      }
    ],
    evidenceSummary: 'Strong evidence from multiple RCTs and meta-analyses supporting increased bleeding risk.'
  },
  {
    id: 'demo-int-2',
    drug1: { 
      id: 'd3', name: 'Sertraline', dosage: '50mg', frequency: 'once daily', 
      route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge' 
    },
    drug2: { 
      id: 'd4', name: 'Tramadol', dosage: '50mg', frequency: 'as needed', 
      route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge' 
    },
    severity: 'major',
    description: 'Concurrent use of sertraline and tramadol may increase the risk of serotonin syndrome, a potentially life-threatening condition.',
    mechanism: 'Both drugs increase serotonin levels through different mechanisms: sertraline inhibits serotonin reuptake while tramadol has weak serotonin reuptake inhibition and releases serotonin.',
    clinicalEffects: [
      'Serotonin syndrome risk',
      'Agitation',
      'Hyperthermia',
      'Tremor',
      'Seizures'
    ],
    management: 'Consider alternative analgesics if possible. If combination is necessary, use lowest effective tramadol doses and educate patient on serotonin syndrome symptoms.',
    evidenceLevel: 'established',
    source: 'NIH RxNav',
    evidenceSummary: 'Case reports and pharmacological evidence support this interaction.'
  }
]

export const DEMO_DISCREPANCIES: MedicationDiscrepancy[] = [
  {
    id: 'demo-disc-1',
    medication: { 
      id: 'm1', name: 'Metoprolol', dosage: '50mg', frequency: 'twice daily',
      route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge'
    },
    type: 'dose-change',
    previousValue: '25mg twice daily',
    currentValue: '50mg twice daily',
    recommendation: 'Confirm dose increase is intentional. Consider monitoring heart rate and blood pressure.',
    requiresAttention: true
  },
  {
    id: 'demo-disc-2',
    medication: { 
      id: 'm2', name: 'Lisinopril', dosage: '10mg', frequency: 'once daily',
      route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge'
    },
    type: 'dose-change',
    previousValue: '5mg once daily',
    currentValue: '10mg once daily',
    recommendation: 'Verify dose uptitration. Monitor renal function and potassium levels.',
    requiresAttention: true
  },
  {
    id: 'demo-disc-3',
    medication: { 
      id: 'm3', name: 'Warfarin', dosage: '5mg', frequency: 'once daily',
      route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge'
    },
    type: 'new',
    currentValue: '5mg once daily',
    recommendation: 'New anticoagulation therapy. Ensure patient education on warfarin, dietary considerations, and INR monitoring schedule.',
    requiresAttention: false
  },
  {
    id: 'demo-disc-4',
    medication: { 
      id: 'm4', name: 'Omeprazole', dosage: '20mg', frequency: 'once daily',
      route: 'oral', startDate: '2024-02-01', status: 'active', source: 'outpatient'
    },
    type: 'stopped',
    previousValue: '20mg once daily',
    recommendation: 'Verify intentional discontinuation. Consider if GI protection still needed given aspirin + warfarin.',
    requiresAttention: true
  }
]

export const DEMO_RESULT: ReconciliationResult = {
  id: 'demo-rec-001',
  patientId: 'pt-001',
  timestamp: new Date().toISOString(),
  status: 'pending',
  dischargeMedications: [
    { id: 'm1', name: 'Warfarin', dosage: '5mg', frequency: 'once daily', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
    { id: 'm2', name: 'Metoprolol', dosage: '50mg', frequency: 'twice daily', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
    { id: 'm3', name: 'Furosemide', dosage: '40mg', frequency: 'once daily', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
    { id: 'm4', name: 'Lisinopril', dosage: '10mg', frequency: 'once daily', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
    { id: 'm5', name: 'Metformin', dosage: '500mg', frequency: 'twice daily', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
    { id: 'm6', name: 'Aspirin', dosage: '81mg', frequency: 'once daily', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
    { id: 'm7', name: 'Tramadol', dosage: '50mg', frequency: 'as needed', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
    { id: 'm8', name: 'Sertraline', dosage: '50mg', frequency: 'once daily', route: 'oral', startDate: '2026-02-10', status: 'active', source: 'discharge', prescriber: 'Dr. Chen' },
  ],
  previousMedications: [
    { id: 'pm1', name: 'Metoprolol', dosage: '25mg', frequency: 'twice daily', route: 'oral', startDate: '2025-06-01', status: 'active', source: 'outpatient' },
    { id: 'pm2', name: 'Lisinopril', dosage: '5mg', frequency: 'once daily', route: 'oral', startDate: '2025-03-15', status: 'active', source: 'outpatient' },
    { id: 'pm3', name: 'Metformin', dosage: '500mg', frequency: 'twice daily', route: 'oral', startDate: '2024-01-10', status: 'active', source: 'outpatient' },
    { id: 'pm4', name: 'Sertraline', dosage: '50mg', frequency: 'once daily', route: 'oral', startDate: '2024-08-20', status: 'active', source: 'outpatient' },
    { id: 'pm5', name: 'Omeprazole', dosage: '20mg', frequency: 'once daily', route: 'oral', startDate: '2024-02-01', status: 'active', source: 'outpatient' },
  ],
  reconciledMedications: [],
  interactions: DEMO_INTERACTIONS,
  duplicates: [],
  discrepancies: DEMO_DISCREPANCIES,
  aiAnalysis: {
    summary: 'This patient has significant medication safety concerns requiring immediate attention. Multiple drug interactions were identified, including a major interaction between warfarin and aspirin, and between sertraline and tramadol. Several dose changes were made during hospitalization that should be verified with the prescriber.',
    riskLevel: 'high',
    riskScore: 72,
    keyFindings: [
      'Major interaction: Warfarin + Aspirin increases bleeding risk significantly',
      'Major interaction: Sertraline + Tramadol may cause serotonin syndrome',
      'Metoprolol dose doubled (25mg → 50mg twice daily)',
      'Lisinopril dose doubled (5mg → 10mg daily)',
      'New anticoagulation with Warfarin started',
      'Omeprazole discontinued - may need GI protection with dual antithrombotic therapy',
      'eGFR 38 mL/min indicates CKD Stage 3 - review Metformin dosing'
    ],
    recommendations: [
      'URGENT: Review warfarin + aspirin combination - ensure clear indication and monitoring plan',
      'Consider alternative to tramadol given sertraline use - acetaminophen may be safer',
      'Reinstate PPI for GI protection with warfarin + aspirin combination',
      'Monitor renal function closely - Metformin may require dose adjustment if eGFR < 30',
      'Establish INR monitoring schedule - target INR 2-3 for atrial fibrillation',
      'Educate patient on signs of bleeding and when to seek emergency care',
      'Schedule follow-up within 7 days for medication review'
    ],
    reasoning: `This 73-year-old male with atrial fibrillation, heart failure, CKD Stage 3, and type 2 diabetes presents a complex medication reconciliation case.

The most significant concern is the concurrent use of warfarin and aspirin. While this combination may be appropriate for certain cardiovascular indications (recent ACS, mechanical valve), it substantially increases bleeding risk. The discontinuation of omeprazole raises additional concern as GI protection is generally recommended with dual antithrombotic therapy.

The sertraline-tramadol interaction poses a risk of serotonin syndrome. Given that tramadol is prescribed PRN for pain, consider whether acetaminophen alone might be sufficient, or if another analgesic would be safer.

The dose increases in metoprolol and lisinopril are common post-heart failure hospitalization but should be confirmed as intentional. The patient's CKD Stage 3 (eGFR 38) warrants close monitoring of renal function and electrolytes with these ACE inhibitor changes.

Metformin at 500mg twice daily is generally acceptable with eGFR of 38 mL/min but requires monitoring. If eGFR drops below 30, dose reduction or discontinuation should be considered.

This patient requires close outpatient follow-up and pharmacist consultation to ensure safe medication management.`,
    confidence: 0.89
  }
}

/**
 * Get demo result for quick demonstration without API calls
 */
export function getDemoResult(): ReconciliationResult {
  return {
    ...DEMO_RESULT,
    id: `demo-${Date.now()}`,
    timestamp: new Date().toISOString()
  }
}

/**
 * Offline Fallback Data
 * 
 * Pre-cached responses for demo resilience when APIs fail.
 * This ensures the demo ALWAYS works, even without network.
 */

export const OFFLINE_PATIENT = {
  id: 'demo-patient',
  name: 'Robert Johnson',
  age: 73,
  gender: 'Male',
  mrn: 'MRN-2024-001',
  admissionDate: '2026-02-08',
  dischargeDate: '2026-02-12',
  conditions: ['Atrial Fibrillation', 'Hypertension', 'Type 2 Diabetes', 'Chronic Back Pain'],
  allergies: ['Penicillin', 'Sulfa drugs'],
}

export const OFFLINE_MEDICATIONS = {
  preAdmission: [
    { id: 'med-1', name: 'Lisinopril', dose: '10mg', frequency: 'Once daily', purpose: 'Blood pressure', status: 'active', rxcui: '104377' },
    { id: 'med-2', name: 'Metformin', dose: '500mg', frequency: 'Twice daily', purpose: 'Diabetes', status: 'active', rxcui: '861007' },
    { id: 'med-3', name: 'Atorvastatin', dose: '20mg', frequency: 'Once daily', purpose: 'Cholesterol', status: 'active', rxcui: '617310' },
    { id: 'med-4', name: 'Aspirin', dose: '81mg', frequency: 'Once daily', purpose: 'Heart protection', status: 'active', rxcui: '243670' },
    { id: 'med-5', name: 'Sertraline', dose: '50mg', frequency: 'Once daily', purpose: 'Depression', status: 'active', rxcui: '312938' },
  ],
  discharge: [
    { id: 'med-1', name: 'Lisinopril', dose: '10mg', frequency: 'Once daily', purpose: 'Blood pressure', status: 'active', rxcui: '104377', isNew: false },
    { id: 'med-2', name: 'Metformin', dose: '500mg', frequency: 'Twice daily', purpose: 'Diabetes', status: 'active', rxcui: '861007', isNew: false },
    { id: 'med-3', name: 'Atorvastatin', dose: '40mg', frequency: 'Once daily', purpose: 'Cholesterol', status: 'active', rxcui: '617311', isNew: false, changed: 'Dose increased' },
    { id: 'med-4', name: 'Aspirin', dose: '81mg', frequency: 'Once daily', purpose: 'Heart protection', status: 'active', rxcui: '243670', isNew: false },
    { id: 'med-5', name: 'Sertraline', dose: '50mg', frequency: 'Once daily', purpose: 'Depression', status: 'active', rxcui: '312938', isNew: false },
    { id: 'med-6', name: 'Warfarin', dose: '5mg', frequency: 'Once daily', purpose: 'Blood thinner', status: 'active', rxcui: '855350', isNew: true },
    { id: 'med-7', name: 'Tramadol', dose: '50mg', frequency: 'As needed', purpose: 'Pain', status: 'active', rxcui: '835605', isNew: true },
    { id: 'med-8', name: 'Omeprazole', dose: '20mg', frequency: 'Once daily', purpose: 'Stomach protection', status: 'active', rxcui: '200329', isNew: true },
  ],
}

export const OFFLINE_INTERACTIONS = [
  {
    id: 'int-1',
    severity: 'critical',
    drugs: ['Warfarin', 'Aspirin'],
    rxcuis: ['855350', '243670'],
    effect: 'Significantly increased bleeding risk',
    mechanism: 'Aspirin inhibits platelet aggregation while Warfarin inhibits clotting factors. Together, they create a synergistic anticoagulant effect that dramatically increases the risk of both minor and major bleeding events.',
    clinicalEffect: 'Major and minor bleeding events, including GI hemorrhage, intracranial bleeding, and prolonged bleeding from minor cuts',
    recommendation: 'Evaluate necessity of aspirin. If both required, use lowest effective doses and monitor INR closely. Consider GI prophylaxis.',
    evidenceLevel: 'High',
    source: 'RxNav, FDA, Clinical Guidelines',
  },
  {
    id: 'int-2',
    severity: 'major',
    drugs: ['Sertraline', 'Tramadol'],
    rxcuis: ['312938', '835605'],
    effect: 'Risk of serotonin syndrome and seizures',
    mechanism: 'Both drugs increase serotonergic activity. Sertraline is an SSRI that blocks serotonin reuptake, while Tramadol also has serotonergic properties and lowers seizure threshold.',
    clinicalEffect: 'Serotonin syndrome (agitation, hyperthermia, hyperreflexia, tremor, sweating), increased seizure risk',
    recommendation: 'Consider alternative pain management (acetaminophen, NSAIDs if appropriate). If tramadol necessary, use lowest dose and monitor for serotonin syndrome symptoms.',
    evidenceLevel: 'High',
    source: 'RxNav, FDA Adverse Events Database',
  },
  {
    id: 'int-3',
    severity: 'major',
    drugs: ['Sertraline', 'Warfarin'],
    rxcuis: ['312938', '855350'],
    effect: 'Increased anticoagulant effect',
    mechanism: 'SSRIs like Sertraline can displace Warfarin from protein binding sites and may impair platelet function, enhancing overall anticoagulant effect.',
    clinicalEffect: 'Elevated INR, increased bleeding risk',
    recommendation: 'Monitor INR more frequently when starting or adjusting Sertraline dose. May need to reduce Warfarin dose.',
    evidenceLevel: 'Moderate',
    source: 'RxNav, Clinical Studies',
  },
  {
    id: 'int-4',
    severity: 'moderate',
    drugs: ['Metformin', 'Lisinopril'],
    rxcuis: ['861007', '104377'],
    effect: 'Increased risk of hypoglycemia',
    mechanism: 'ACE inhibitors may improve insulin sensitivity, potentially enhancing the glucose-lowering effect of Metformin.',
    clinicalEffect: 'Hypoglycemia, especially in patients with reduced kidney function',
    recommendation: 'Monitor blood glucose, especially when initiating or changing doses. Generally well-tolerated but awareness needed.',
    evidenceLevel: 'Low-Moderate',
    source: 'Clinical literature',
  },
]

export const OFFLINE_AI_REASONING = {
  summary: 'High-risk medication regimen requiring immediate attention',
  overallRisk: 'high',
  riskScore: 78,
  steps: [
    {
      type: 'analysis',
      title: 'Initial Assessment',
      content: 'Reviewing 8-medication regimen for 73-year-old patient with atrial fibrillation, hypertension, diabetes, and chronic pain.',
      timestamp: '0.2s',
    },
    {
      type: 'finding',
      title: 'Critical Finding: Warfarin + Aspirin',
      content: 'CRITICAL: Concurrent use of Warfarin (new) and Aspirin significantly increases bleeding risk. This combination is the leading cause of anticoagulant-related emergency department visits.',
      severity: 'critical',
      confidence: 0.95,
      timestamp: '0.8s',
    },
    {
      type: 'finding',
      title: 'Major Finding: Serotonin Syndrome Risk',
      content: 'MAJOR: Sertraline + Tramadol combination carries risk of serotonin syndrome. Both medications increase serotonergic activity through different mechanisms.',
      severity: 'major',
      confidence: 0.88,
      timestamp: '1.4s',
    },
    {
      type: 'analysis',
      title: 'Metabolic Pathway Analysis',
      content: 'Sertraline may affect Tramadol metabolism. Warfarin levels may be elevated by concurrent medications. Recommend INR monitoring.',
      timestamp: '2.1s',
    },
    {
      type: 'lab',
      title: 'Lab Integration',
      content: 'eGFR 38 mL/min/1.73m² (Stage 3b CKD) requires dose considerations for Metformin. Current dose appropriate but should be monitored.',
      timestamp: '2.8s',
    },
    {
      type: 'recommendation',
      title: 'Priority Recommendations',
      content: '1. Evaluate necessity of dual antiplatelet/anticoagulant therapy\n2. Consider acetaminophen as alternative to Tramadol\n3. Increase INR monitoring frequency\n4. Ensure patient education on bleeding signs',
      timestamp: '3.5s',
    },
  ],
  recommendations: [
    {
      priority: 'urgent',
      action: 'Review Warfarin + Aspirin necessity',
      rationale: 'Unless strong indication for dual therapy, consider discontinuing aspirin to reduce bleeding risk',
    },
    {
      priority: 'high',
      action: 'Replace Tramadol with acetaminophen',
      rationale: 'Avoid serotonin syndrome risk; acetaminophen is safer for this patient',
    },
    {
      priority: 'moderate',
      action: 'Schedule INR check in 3-5 days',
      rationale: 'Multiple medications affect warfarin; close monitoring essential during transition',
    },
    {
      priority: 'routine',
      action: 'Monitor for hypoglycemia',
      rationale: 'Metformin + Lisinopril may enhance glucose lowering; patient education advised',
    },
  ],
  analysisTime: 4.2,
  dataSource: 'offline-fallback',
}

export const OFFLINE_GRAPH_DATA = {
  nodes: [
    { id: 'warfarin', name: 'Warfarin', group: 'anticoagulant', isNew: true },
    { id: 'aspirin', name: 'Aspirin', group: 'antiplatelet', isNew: false },
    { id: 'sertraline', name: 'Sertraline', group: 'antidepressant', isNew: false },
    { id: 'tramadol', name: 'Tramadol', group: 'analgesic', isNew: true },
    { id: 'metformin', name: 'Metformin', group: 'antidiabetic', isNew: false },
    { id: 'lisinopril', name: 'Lisinopril', group: 'antihypertensive', isNew: false },
    { id: 'atorvastatin', name: 'Atorvastatin', group: 'statin', isNew: false },
    { id: 'omeprazole', name: 'Omeprazole', group: 'ppi', isNew: true },
    { id: 'cyp2d6', name: 'CYP2D6', group: 'enzyme', isEnzyme: true },
    { id: 'cyp2c9', name: 'CYP2C9', group: 'enzyme', isEnzyme: true },
    { id: 'cyp3a4', name: 'CYP3A4', group: 'enzyme', isEnzyme: true },
  ],
  links: [
    { source: 'warfarin', target: 'aspirin', type: 'interaction', severity: 'critical' },
    { source: 'sertraline', target: 'tramadol', type: 'interaction', severity: 'major' },
    { source: 'sertraline', target: 'warfarin', type: 'interaction', severity: 'major' },
    { source: 'metformin', target: 'lisinopril', type: 'interaction', severity: 'moderate' },
    { source: 'sertraline', target: 'cyp2d6', type: 'inhibits', severity: 'enzyme' },
    { source: 'tramadol', target: 'cyp2d6', type: 'substrate', severity: 'enzyme' },
    { source: 'warfarin', target: 'cyp2c9', type: 'substrate', severity: 'enzyme' },
    { source: 'sertraline', target: 'cyp2c9', type: 'inhibits', severity: 'enzyme' },
    { source: 'atorvastatin', target: 'cyp3a4', type: 'substrate', severity: 'enzyme' },
  ],
}

export const OFFLINE_LAB_RESULTS = {
  results: [
    { name: 'eGFR', value: 38, unit: 'mL/min/1.73m²', flag: 'low', reference: '>60', interpretation: 'Stage 3b CKD' },
    { name: 'Creatinine', value: 1.8, unit: 'mg/dL', flag: 'high', reference: '0.7-1.3', interpretation: 'Elevated' },
    { name: 'INR', value: 2.4, unit: '', flag: 'normal', reference: '2.0-3.0', interpretation: 'Therapeutic (on Warfarin)' },
    { name: 'Hemoglobin', value: 12.1, unit: 'g/dL', flag: 'low', reference: '13.5-17.5', interpretation: 'Mild anemia' },
    { name: 'Platelets', value: 185, unit: 'K/uL', flag: 'normal', reference: '150-400', interpretation: 'Normal' },
    { name: 'Glucose', value: 142, unit: 'mg/dL', flag: 'high', reference: '70-100', interpretation: 'Elevated fasting' },
    { name: 'HbA1c', value: 7.2, unit: '%', flag: 'high', reference: '<5.7', interpretation: 'Moderate diabetes control' },
  ],
  alerts: [
    { type: 'renal', message: 'Stage 3b CKD may affect medication clearance. Review Metformin dosing.' },
    { type: 'bleeding', message: 'Mild anemia - monitor for bleeding signs with anticoagulant therapy.' },
  ],
}

// Check if we should use offline mode
export function shouldUseOffline(): boolean {
  if (typeof window === 'undefined') return false
  
  // Check for forced offline mode
  if (localStorage.getItem('medrec-offline-mode') === 'true') return true
  
  // Check navigator.onLine
  if (!navigator.onLine) return true
  
  return false
}

// Enable/disable offline mode
export function setOfflineMode(enabled: boolean): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('medrec-offline-mode', enabled ? 'true' : 'false')
}

export function getOfflineMode(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem('medrec-offline-mode') === 'true'
}

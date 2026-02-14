import neo4j, { Driver, Session } from 'neo4j-driver'

let driver: Driver | null = null

export function getDriver(): Driver {
  if (!driver) {
    const uri = process.env.NEO4J_URI || 'bolt://localhost:7687'
    const user = process.env.NEO4J_USER || 'neo4j'
    const password = process.env.NEO4J_PASSWORD || 'password'
    
    driver = neo4j.driver(uri, neo4j.auth.basic(user, password))
  }
  return driver
}

export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close()
    driver = null
  }
}

export async function getSession(): Promise<Session> {
  return getDriver().session()
}

// Drug interaction queries using knowledge graph
export interface InteractionResult {
  drug1: string
  drug2: string
  severity: string
  mechanism: string
  effects: string[]
  management: string
}

export async function findDrugInteractions(medications: string[]): Promise<InteractionResult[]> {
  const session = await getSession()
  
  try {
    const result = await session.run(`
      UNWIND $medications AS med1
      UNWIND $medications AS med2
      WHERE med1 < med2
      MATCH (d1:Drug {name: med1})-[r:INTERACTS_WITH]->(d2:Drug {name: med2})
      RETURN d1.name AS drug1, d2.name AS drug2, 
             r.severity AS severity, r.mechanism AS mechanism,
             r.effects AS effects, r.management AS management
    `, { medications })
    
    return result.records.map(record => ({
      drug1: record.get('drug1'),
      drug2: record.get('drug2'),
      severity: record.get('severity'),
      mechanism: record.get('mechanism'),
      effects: record.get('effects') || [],
      management: record.get('management'),
    }))
  } finally {
    await session.close()
  }
}

export async function findContraindications(
  medications: string[],
  conditions: string[]
): Promise<Array<{ drug: string; condition: string; reason: string; severity: string }>> {
  const session = await getSession()
  
  try {
    const result = await session.run(`
      UNWIND $medications AS medName
      UNWIND $conditions AS condName
      MATCH (d:Drug {name: medName})-[r:CONTRAINDICATED_FOR]->(c:Condition {name: condName})
      RETURN d.name AS drug, c.name AS condition, r.reason AS reason, r.severity AS severity
    `, { medications, conditions })
    
    return result.records.map(record => ({
      drug: record.get('drug'),
      condition: record.get('condition'),
      reason: record.get('reason'),
      severity: record.get('severity'),
    }))
  } finally {
    await session.close()
  }
}

export async function findTherapeuticDuplicates(
  medications: string[]
): Promise<Array<{ drugs: string[]; therapeuticClass: string }>> {
  const session = await getSession()
  
  try {
    const result = await session.run(`
      UNWIND $medications AS medName
      MATCH (d:Drug {name: medName})-[:BELONGS_TO]->(tc:TherapeuticClass)
      WITH tc, collect(d.name) AS drugs
      WHERE size(drugs) > 1
      RETURN drugs, tc.name AS therapeuticClass
    `, { medications })
    
    return result.records.map(record => ({
      drugs: record.get('drugs'),
      therapeuticClass: record.get('therapeuticClass'),
    }))
  } finally {
    await session.close()
  }
}

export async function getMetabolismPath(drugName: string): Promise<any> {
  const session = await getSession()
  
  try {
    const result = await session.run(`
      MATCH path = (d:Drug {name: $drugName})-[:METABOLIZED_BY*1..3]->(e:Enzyme)
      RETURN path
    `, { drugName })
    
    return result.records.map(record => record.get('path'))
  } finally {
    await session.close()
  }
}

// Initialize knowledge graph with sample data
export async function initializeKnowledgeGraph(): Promise<void> {
  const session = await getSession()
  
  try {
    // Create indexes
    await session.run('CREATE INDEX IF NOT EXISTS FOR (d:Drug) ON (d.name)')
    await session.run('CREATE INDEX IF NOT EXISTS FOR (c:Condition) ON (c.name)')
    await session.run('CREATE INDEX IF NOT EXISTS FOR (e:Enzyme) ON (e.name)')
    await session.run('CREATE INDEX IF NOT EXISTS FOR (tc:TherapeuticClass) ON (tc.name)')
    
    // Sample drug data with interactions
    const drugs = [
      { name: 'Warfarin', rxcui: '11289', class: 'Anticoagulants' },
      { name: 'Aspirin', rxcui: '1191', class: 'NSAIDs' },
      { name: 'Lisinopril', rxcui: '29046', class: 'ACE Inhibitors' },
      { name: 'Metformin', rxcui: '6809', class: 'Biguanides' },
      { name: 'Atorvastatin', rxcui: '83367', class: 'Statins' },
      { name: 'Omeprazole', rxcui: '7646', class: 'Proton Pump Inhibitors' },
      { name: 'Amlodipine', rxcui: '17767', class: 'Calcium Channel Blockers' },
      { name: 'Metoprolol', rxcui: '6918', class: 'Beta Blockers' },
      { name: 'Furosemide', rxcui: '4603', class: 'Loop Diuretics' },
      { name: 'Gabapentin', rxcui: '25480', class: 'Anticonvulsants' },
      { name: 'Sertraline', rxcui: '36437', class: 'SSRIs' },
      { name: 'Tramadol', rxcui: '10689', class: 'Opioid Analgesics' },
      { name: 'Clopidogrel', rxcui: '32968', class: 'Antiplatelets' },
      { name: 'Carvedilol', rxcui: '20352', class: 'Beta Blockers' },
      { name: 'Losartan', rxcui: '52175', class: 'ARBs' },
    ]
    
    // Create drugs and therapeutic classes
    for (const drug of drugs) {
      await session.run(`
        MERGE (d:Drug {name: $name})
        SET d.rxcui = $rxcui
        MERGE (tc:TherapeuticClass {name: $class})
        MERGE (d)-[:BELONGS_TO]->(tc)
      `, drug)
    }
    
    // Create known drug interactions
    const interactions = [
      {
        drug1: 'Warfarin', drug2: 'Aspirin',
        severity: 'major',
        mechanism: 'Additive anticoagulant effects; aspirin inhibits platelet aggregation while warfarin inhibits clotting factors',
        effects: ['Increased bleeding risk', 'GI hemorrhage', 'Intracranial bleeding'],
        management: 'Avoid combination if possible. If necessary, use lowest aspirin dose and monitor INR closely.'
      },
      {
        drug1: 'Sertraline', drug2: 'Tramadol',
        severity: 'major',
        mechanism: 'Both increase serotonin levels; risk of serotonin syndrome',
        effects: ['Serotonin syndrome', 'Seizures', 'Hyperthermia'],
        management: 'Avoid combination. If necessary, start with low doses and monitor for serotonin syndrome symptoms.'
      },
      {
        drug1: 'Lisinopril', drug2: 'Losartan',
        severity: 'major',
        mechanism: 'Dual RAAS blockade increases risk of adverse effects',
        effects: ['Hyperkalemia', 'Hypotension', 'Acute kidney injury'],
        management: 'Generally avoid combination. Monitor potassium and renal function if used together.'
      },
      {
        drug1: 'Clopidogrel', drug2: 'Omeprazole',
        severity: 'moderate',
        mechanism: 'Omeprazole inhibits CYP2C19, reducing clopidogrel activation',
        effects: ['Reduced antiplatelet effect', 'Increased cardiovascular events'],
        management: 'Consider alternative PPI (pantoprazole) or H2 blocker if acid suppression needed.'
      },
      {
        drug1: 'Metoprolol', drug2: 'Carvedilol',
        severity: 'moderate',
        mechanism: 'Additive beta-blockade',
        effects: ['Bradycardia', 'Heart block', 'Hypotension'],
        management: 'Generally avoid dual beta-blocker therapy. Review indication and consolidate if possible.'
      },
      {
        drug1: 'Warfarin', drug2: 'Atorvastatin',
        severity: 'moderate',
        mechanism: 'Atorvastatin may inhibit warfarin metabolism',
        effects: ['Increased INR', 'Bleeding risk'],
        management: 'Monitor INR closely when starting or adjusting statin dose.'
      },
      {
        drug1: 'Furosemide', drug2: 'Lisinopril',
        severity: 'moderate',
        mechanism: 'Risk of first-dose hypotension with ACE inhibitor + diuretic',
        effects: ['Hypotension', 'Syncope', 'Renal function changes'],
        management: 'Start ACE inhibitor at low dose. Consider holding diuretic for first ACE inhibitor dose.'
      },
    ]
    
    for (const interaction of interactions) {
      await session.run(`
        MATCH (d1:Drug {name: $drug1})
        MATCH (d2:Drug {name: $drug2})
        MERGE (d1)-[r:INTERACTS_WITH]->(d2)
        SET r.severity = $severity,
            r.mechanism = $mechanism,
            r.effects = $effects,
            r.management = $management
      `, interaction)
    }
    
    // Create conditions and contraindications
    const conditions = [
      { name: 'Chronic Kidney Disease', icd10: 'N18' },
      { name: 'Heart Failure', icd10: 'I50' },
      { name: 'Type 2 Diabetes', icd10: 'E11' },
      { name: 'Hypertension', icd10: 'I10' },
      { name: 'Atrial Fibrillation', icd10: 'I48' },
      { name: 'GERD', icd10: 'K21' },
      { name: 'Asthma', icd10: 'J45' },
    ]
    
    for (const condition of conditions) {
      await session.run(`
        MERGE (c:Condition {name: $name})
        SET c.icd10 = $icd10
      `, condition)
    }
    
    // Contraindications
    const contraindications = [
      {
        drug: 'Metformin', condition: 'Chronic Kidney Disease',
        reason: 'Risk of lactic acidosis with impaired renal clearance',
        severity: 'major'
      },
      {
        drug: 'Metoprolol', condition: 'Asthma',
        reason: 'Beta-blockers may cause bronchospasm',
        severity: 'major'
      },
    ]
    
    for (const contra of contraindications) {
      await session.run(`
        MATCH (d:Drug {name: $drug})
        MATCH (c:Condition {name: $condition})
        MERGE (d)-[r:CONTRAINDICATED_FOR]->(c)
        SET r.reason = $reason, r.severity = $severity
      `, contra)
    }
    
  } finally {
    await session.close()
  }
}

// Fallback mock data when Neo4j is unavailable
export const MOCK_INTERACTIONS: Record<string, InteractionResult> = {
  'Warfarin-Aspirin': {
    drug1: 'Warfarin',
    drug2: 'Aspirin',
    severity: 'major',
    mechanism: 'Additive anticoagulant effects; aspirin inhibits platelet aggregation while warfarin inhibits clotting factors',
    effects: ['Increased bleeding risk', 'GI hemorrhage', 'Intracranial bleeding'],
    management: 'Avoid combination if possible. If necessary, use lowest aspirin dose and monitor INR closely.'
  },
  'Sertraline-Tramadol': {
    drug1: 'Sertraline',
    drug2: 'Tramadol',
    severity: 'major',
    mechanism: 'Both increase serotonin levels; risk of serotonin syndrome',
    effects: ['Serotonin syndrome', 'Seizures', 'Hyperthermia'],
    management: 'Avoid combination. If necessary, start with low doses and monitor for serotonin syndrome symptoms.'
  },
  'Clopidogrel-Omeprazole': {
    drug1: 'Clopidogrel',
    drug2: 'Omeprazole',
    severity: 'moderate',
    mechanism: 'Omeprazole inhibits CYP2C19, reducing clopidogrel activation',
    effects: ['Reduced antiplatelet effect', 'Increased cardiovascular events'],
    management: 'Consider alternative PPI (pantoprazole) or H2 blocker if acid suppression needed.'
  },
}

export function getMockInteractions(medications: string[]): InteractionResult[] {
  const results: InteractionResult[] = []
  const medLower = medications.map(m => m.toLowerCase())
  
  for (const [key, interaction] of Object.entries(MOCK_INTERACTIONS)) {
    const [d1, d2] = key.split('-')
    if (medLower.includes(d1.toLowerCase()) && medLower.includes(d2.toLowerCase())) {
      results.push(interaction)
    }
  }
  
  return results
}

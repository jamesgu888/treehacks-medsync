/**
 * Knowledge Graph Data Model
 * Comprehensive drug-enzyme-condition relationships
 */

export interface GraphNode {
  id: string
  label: string
  type: 'drug' | 'enzyme' | 'condition' | 'gene' | 'transporter' | 'pathway'
  properties: Record<string, any>
  color?: string
  size?: number
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  type: 'interacts_with' | 'metabolized_by' | 'inhibits' | 'induces' | 'treats' | 'contraindicated_for' | 'substrate_of' | 'transported_by'
  properties: Record<string, any>
  severity?: 'critical' | 'major' | 'moderate' | 'minor'
  color?: string
  label?: string
}

export interface KnowledgeGraph {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

// Drug Transporters
export const DRUG_TRANSPORTERS: GraphNode[] = [
  {
    id: 'pgp',
    label: 'P-glycoprotein',
    type: 'transporter',
    properties: {
      fullName: 'P-glycoprotein (MDR1/ABCB1)',
      location: 'Intestine, Liver, Kidney, Blood-Brain Barrier',
      function: 'Efflux transporter - pumps drugs out of cells',
      substrates: ['digoxin', 'loperamide', 'cyclosporine', 'tacrolimus', 'dabigatran'],
      inhibitors: ['amiodarone', 'verapamil', 'clarithromycin', 'itraconazole', 'ritonavir'],
      inducers: ['rifampin', 'St. John\'s Wort', 'carbamazepine']
    },
    color: '#06B6D4'
  },
  {
    id: 'oatp1b1',
    label: 'OATP1B1',
    type: 'transporter',
    properties: {
      fullName: 'Organic Anion Transporting Polypeptide 1B1',
      location: 'Liver',
      function: 'Uptake transporter - brings drugs into hepatocytes',
      substrates: ['atorvastatin', 'rosuvastatin', 'simvastatin', 'methotrexate', 'repaglinide'],
      inhibitors: ['cyclosporine', 'gemfibrozil', 'rifampin']
    },
    color: '#84CC16'
  }
]

// Common Medical Conditions
export const CONDITIONS: GraphNode[] = [
  { id: 'afib', label: 'Atrial Fibrillation', type: 'condition', properties: { icd10: 'I48', treatments: ['warfarin', 'apixaban', 'rivaroxaban', 'metoprolol', 'diltiazem', 'amiodarone'] }, color: '#EF4444' },
  { id: 'htn', label: 'Hypertension', type: 'condition', properties: { icd10: 'I10', treatments: ['lisinopril', 'amlodipine', 'metoprolol', 'losartan', 'hydrochlorothiazide'] }, color: '#EF4444' },
  { id: 't2dm', label: 'Type 2 Diabetes', type: 'condition', properties: { icd10: 'E11', treatments: ['metformin', 'glipizide', 'sitagliptin', 'empagliflozin', 'insulin'] }, color: '#EF4444' },
  { id: 'chf', label: 'Heart Failure', type: 'condition', properties: { icd10: 'I50', treatments: ['lisinopril', 'carvedilol', 'spironolactone', 'furosemide', 'entresto'] }, color: '#EF4444' },
  { id: 'ckd', label: 'Chronic Kidney Disease', type: 'condition', properties: { icd10: 'N18', contraindicated: ['metformin (severe)', 'NSAIDs', 'lithium'] }, color: '#EF4444' },
  { id: 'depression', label: 'Depression', type: 'condition', properties: { icd10: 'F32', treatments: ['sertraline', 'fluoxetine', 'escitalopram', 'bupropion', 'venlafaxine'] }, color: '#EF4444' },
  { id: 'cad', label: 'Coronary Artery Disease', type: 'condition', properties: { icd10: 'I25', treatments: ['aspirin', 'clopidogrel', 'atorvastatin', 'metoprolol', 'lisinopril'] }, color: '#EF4444' },
  { id: 'gerd', label: 'GERD', type: 'condition', properties: { icd10: 'K21', treatments: ['omeprazole', 'pantoprazole', 'famotidine'] }, color: '#EF4444' },
  { id: 'pain', label: 'Chronic Pain', type: 'condition', properties: { icd10: 'G89', treatments: ['tramadol', 'gabapentin', 'duloxetine', 'acetaminophen'] }, color: '#EF4444' },
  { id: 'anxiety', label: 'Anxiety Disorder', type: 'condition', properties: { icd10: 'F41', treatments: ['sertraline', 'escitalopram', 'buspirone', 'alprazolam'] }, color: '#EF4444' }
]

// Comprehensive Drug Database
export const DRUGS: GraphNode[] = [
  // Anticoagulants
  { id: 'warfarin', label: 'Warfarin', type: 'drug', properties: { class: 'Anticoagulant', mechanism: 'Vitamin K antagonist', metabolizedBy: ['cyp2c9', 'cyp3a4'], halfLife: '40 hours' }, color: '#F97316' },
  { id: 'apixaban', label: 'Apixaban', type: 'drug', properties: { class: 'DOAC', mechanism: 'Factor Xa inhibitor', metabolizedBy: ['cyp3a4'], transporter: ['pgp'] }, color: '#F97316' },
  { id: 'rivaroxaban', label: 'Rivaroxaban', type: 'drug', properties: { class: 'DOAC', mechanism: 'Factor Xa inhibitor', metabolizedBy: ['cyp3a4', 'cyp2j2'], transporter: ['pgp'] }, color: '#F97316' },
  
  // Antiplatelets
  { id: 'aspirin', label: 'Aspirin', type: 'drug', properties: { class: 'Antiplatelet', mechanism: 'COX-1 inhibitor', metabolizedBy: ['hydrolysis'] }, color: '#F97316' },
  { id: 'clopidogrel', label: 'Clopidogrel', type: 'drug', properties: { class: 'Antiplatelet', mechanism: 'P2Y12 inhibitor', metabolizedBy: ['cyp2c19', 'cyp3a4'], prodrug: true }, color: '#F97316' },
  
  // Beta Blockers
  { id: 'metoprolol', label: 'Metoprolol', type: 'drug', properties: { class: 'Beta Blocker', mechanism: 'Beta-1 selective', metabolizedBy: ['cyp2d6'] }, color: '#3B82F6' },
  { id: 'carvedilol', label: 'Carvedilol', type: 'drug', properties: { class: 'Beta Blocker', mechanism: 'Non-selective + alpha block', metabolizedBy: ['cyp2d6', 'cyp2c9'] }, color: '#3B82F6' },
  
  // ACE Inhibitors
  { id: 'lisinopril', label: 'Lisinopril', type: 'drug', properties: { class: 'ACE Inhibitor', mechanism: 'ACE inhibition', metabolizedBy: ['renal'], renalExcretion: true }, color: '#10B981' },
  { id: 'enalapril', label: 'Enalapril', type: 'drug', properties: { class: 'ACE Inhibitor', mechanism: 'ACE inhibition', prodrug: true }, color: '#10B981' },
  
  // ARBs
  { id: 'losartan', label: 'Losartan', type: 'drug', properties: { class: 'ARB', mechanism: 'AT1 receptor blocker', metabolizedBy: ['cyp2c9', 'cyp3a4'] }, color: '#10B981' },
  { id: 'valsartan', label: 'Valsartan', type: 'drug', properties: { class: 'ARB', mechanism: 'AT1 receptor blocker', metabolizedBy: ['minimal'] }, color: '#10B981' },
  
  // Diuretics
  { id: 'furosemide', label: 'Furosemide', type: 'drug', properties: { class: 'Loop Diuretic', mechanism: 'NKCC2 inhibitor' }, color: '#6366F1' },
  { id: 'spironolactone', label: 'Spironolactone', type: 'drug', properties: { class: 'K-sparing Diuretic', mechanism: 'Aldosterone antagonist', potassiumRetaining: true }, color: '#6366F1' },
  { id: 'hydrochlorothiazide', label: 'HCTZ', type: 'drug', properties: { class: 'Thiazide Diuretic', mechanism: 'NCC inhibitor' }, color: '#6366F1' },
  
  // Statins
  { id: 'atorvastatin', label: 'Atorvastatin', type: 'drug', properties: { class: 'Statin', mechanism: 'HMG-CoA reductase inhibitor', metabolizedBy: ['cyp3a4'], transporter: ['oatp1b1'] }, color: '#A855F7' },
  { id: 'simvastatin', label: 'Simvastatin', type: 'drug', properties: { class: 'Statin', mechanism: 'HMG-CoA reductase inhibitor', metabolizedBy: ['cyp3a4'], transporter: ['oatp1b1'] }, color: '#A855F7' },
  { id: 'rosuvastatin', label: 'Rosuvastatin', type: 'drug', properties: { class: 'Statin', mechanism: 'HMG-CoA reductase inhibitor', metabolizedBy: ['cyp2c9'], transporter: ['oatp1b1'] }, color: '#A855F7' },
  
  // Diabetes Medications
  { id: 'metformin', label: 'Metformin', type: 'drug', properties: { class: 'Biguanide', mechanism: 'AMPK activation', renalExcretion: true, lacticAcidosisRisk: true }, color: '#EC4899' },
  { id: 'glipizide', label: 'Glipizide', type: 'drug', properties: { class: 'Sulfonylurea', mechanism: 'K-ATP channel blocker', metabolizedBy: ['cyp2c9'] }, color: '#EC4899' },
  
  // PPIs
  { id: 'omeprazole', label: 'Omeprazole', type: 'drug', properties: { class: 'PPI', mechanism: 'H+/K+ ATPase inhibitor', metabolizedBy: ['cyp2c19', 'cyp3a4'], cyp2c19Inhibitor: true }, color: '#14B8A6' },
  { id: 'pantoprazole', label: 'Pantoprazole', type: 'drug', properties: { class: 'PPI', mechanism: 'H+/K+ ATPase inhibitor', metabolizedBy: ['cyp2c19'], weakerCyp2c19: true }, color: '#14B8A6' },
  { id: 'esomeprazole', label: 'Esomeprazole', type: 'drug', properties: { class: 'PPI', mechanism: 'H+/K+ ATPase inhibitor', metabolizedBy: ['cyp2c19', 'cyp3a4'] }, color: '#14B8A6' },
  
  // SSRIs
  { id: 'sertraline', label: 'Sertraline', type: 'drug', properties: { class: 'SSRI', mechanism: 'Serotonin reuptake inhibitor', metabolizedBy: ['cyp2d6', 'cyp3a4'], serotoninergic: true }, color: '#8B5CF6' },
  { id: 'fluoxetine', label: 'Fluoxetine', type: 'drug', properties: { class: 'SSRI', mechanism: 'Serotonin reuptake inhibitor', metabolizedBy: ['cyp2d6'], cyp2d6Inhibitor: true, serotoninergic: true }, color: '#8B5CF6' },
  { id: 'paroxetine', label: 'Paroxetine', type: 'drug', properties: { class: 'SSRI', mechanism: 'Serotonin reuptake inhibitor', metabolizedBy: ['cyp2d6'], cyp2d6Inhibitor: true, serotoninergic: true }, color: '#8B5CF6' },
  { id: 'citalopram', label: 'Citalopram', type: 'drug', properties: { class: 'SSRI', mechanism: 'Serotonin reuptake inhibitor', metabolizedBy: ['cyp2c19', 'cyp3a4'], serotoninergic: true }, color: '#8B5CF6' },
  { id: 'escitalopram', label: 'Escitalopram', type: 'drug', properties: { class: 'SSRI', mechanism: 'Serotonin reuptake inhibitor', metabolizedBy: ['cyp2c19', 'cyp3a4'], serotoninergic: true }, color: '#8B5CF6' },
  
  // Opioids
  { id: 'tramadol', label: 'Tramadol', type: 'drug', properties: { class: 'Opioid', mechanism: 'mu-opioid agonist + SNRI', metabolizedBy: ['cyp2d6', 'cyp3a4'], serotoninergic: true, seizureRisk: true }, color: '#EF4444' },
  { id: 'oxycodone', label: 'Oxycodone', type: 'drug', properties: { class: 'Opioid', mechanism: 'mu-opioid agonist', metabolizedBy: ['cyp3a4', 'cyp2d6'], cnsDepressant: true }, color: '#EF4444' },
  { id: 'codeine', label: 'Codeine', type: 'drug', properties: { class: 'Opioid', mechanism: 'Prodrug to morphine', metabolizedBy: ['cyp2d6'], prodrug: true }, color: '#EF4444' },
  
  // Cardiac
  { id: 'digoxin', label: 'Digoxin', type: 'drug', properties: { class: 'Cardiac Glycoside', mechanism: 'Na+/K+ ATPase inhibitor', transporter: ['pgp'], narrowTherapeuticIndex: true }, color: '#F97316' },
  { id: 'amiodarone', label: 'Amiodarone', type: 'drug', properties: { class: 'Antiarrhythmic', mechanism: 'Class III', metabolizedBy: ['cyp3a4', 'cyp2c8'], cyp3a4Inhibitor: true, pgpInhibitor: true }, color: '#F97316' },
  { id: 'verapamil', label: 'Verapamil', type: 'drug', properties: { class: 'CCB', mechanism: 'L-type calcium channel blocker', metabolizedBy: ['cyp3a4'], pgpInhibitor: true }, color: '#F97316' },
  { id: 'diltiazem', label: 'Diltiazem', type: 'drug', properties: { class: 'CCB', mechanism: 'L-type calcium channel blocker', metabolizedBy: ['cyp3a4'], cyp3a4Inhibitor: true }, color: '#F97316' },
  { id: 'amlodipine', label: 'Amlodipine', type: 'drug', properties: { class: 'CCB', mechanism: 'L-type calcium channel blocker', metabolizedBy: ['cyp3a4'] }, color: '#F97316' },
  
  // Antibiotics
  { id: 'ciprofloxacin', label: 'Ciprofloxacin', type: 'drug', properties: { class: 'Fluoroquinolone', mechanism: 'DNA gyrase inhibitor', cyp1a2Inhibitor: true, qtProlongation: true }, color: '#22C55E' },
  { id: 'clarithromycin', label: 'Clarithromycin', type: 'drug', properties: { class: 'Macrolide', mechanism: '50S ribosome inhibitor', metabolizedBy: ['cyp3a4'], cyp3a4Inhibitor: true, pgpInhibitor: true }, color: '#22C55E' },
  
  // Other
  { id: 'lithium', label: 'Lithium', type: 'drug', properties: { class: 'Mood Stabilizer', mechanism: 'Unknown', renalExcretion: true, narrowTherapeuticIndex: true }, color: '#64748B' },
  { id: 'tizanidine', label: 'Tizanidine', type: 'drug', properties: { class: 'Muscle Relaxant', mechanism: 'Alpha-2 agonist', metabolizedBy: ['cyp1a2'] }, color: '#64748B' },
  { id: 'alprazolam', label: 'Alprazolam', type: 'drug', properties: { class: 'Benzodiazepine', mechanism: 'GABA-A modulator', metabolizedBy: ['cyp3a4'], cnsDepressant: true }, color: '#64748B' },
  { id: 'lorazepam', label: 'Lorazepam', type: 'drug', properties: { class: 'Benzodiazepine', mechanism: 'GABA-A modulator', metabolizedBy: ['glucuronidation'], cnsDepressant: true }, color: '#64748B' }
]

/**
 * Build the complete knowledge graph
 */
export function buildFullKnowledgeGraph(): KnowledgeGraph {
  const nodes: GraphNode[] = [...DRUGS, ...DRUG_TRANSPORTERS, ...CONDITIONS]
  const edges: GraphEdge[] = []
  
  // Add metabolized_by edges for drugs
  for (const drug of DRUGS) {
    const metabolizers = drug.properties.metabolizedBy as string[] | undefined
    if (metabolizers) {
      for (const enzyme of metabolizers) {
        const enzymeId = enzyme.toLowerCase()
        if (nodes.some(n => n.id === enzymeId)) {
          edges.push({
            id: `${drug.id}-metabolized-${enzymeId}`,
            source: drug.id,
            target: enzymeId,
            type: 'metabolized_by',
            properties: {},
            color: '#94A3B8',
            label: 'metabolized by'
          })
        }
      }
    }
    
    // Add transporter edges
    const transporters = drug.properties.transporter as string[] | undefined
    if (transporters) {
      for (const transporter of transporters) {
        if (nodes.some(n => n.id === transporter)) {
          edges.push({
            id: `${drug.id}-transported-${transporter}`,
            source: drug.id,
            target: transporter,
            type: 'transported_by',
            properties: {},
            color: '#06B6D4',
            label: 'transported by'
          })
        }
      }
    }
  }
  
  // Add condition treatment edges
  for (const condition of CONDITIONS) {
    const treatments = condition.properties.treatments as string[] | undefined
    if (treatments) {
      for (const treatment of treatments) {
        const drugNode = DRUGS.find(d => d.label.toLowerCase() === treatment.toLowerCase())
        if (drugNode) {
          edges.push({
            id: `${drugNode.id}-treats-${condition.id}`,
            source: drugNode.id,
            target: condition.id,
            type: 'treats',
            properties: {},
            color: '#10B981',
            label: 'treats'
          })
        }
      }
    }
  }
  
  return { nodes, edges }
}

/**
 * Get subgraph for specific medications
 */
export function getSubgraphForMedications(medicationNames: string[]): KnowledgeGraph {
  const fullGraph = buildFullKnowledgeGraph()
  const normalizedNames = medicationNames.map(n => n.toLowerCase().replace(/\s+/g, ''))
  
  // Find matching drug nodes
  const matchedDrugNodes = fullGraph.nodes.filter(node => {
    if (node.type !== 'drug') return false
    const normalizedLabel = node.label.toLowerCase().replace(/\s+/g, '')
    return normalizedNames.some(name => 
      normalizedLabel.includes(name) || name.includes(normalizedLabel)
    )
  })
  
  const drugIds = new Set(matchedDrugNodes.map(n => n.id))
  
  // Find all connected nodes (enzymes, conditions, transporters)
  const connectedNodeIds = new Set<string>(drugIds)
  const relevantEdges: GraphEdge[] = []
  
  for (const edge of fullGraph.edges) {
    if (drugIds.has(edge.source)) {
      connectedNodeIds.add(edge.target)
      relevantEdges.push(edge)
    }
    if (drugIds.has(edge.target)) {
      connectedNodeIds.add(edge.source)
      relevantEdges.push(edge)
    }
  }
  
  // Get all relevant nodes
  const relevantNodes = fullGraph.nodes.filter(n => connectedNodeIds.has(n.id))
  
  return { nodes: relevantNodes, edges: relevantEdges }
}

/**
 * Find interaction path between two drugs
 */
export function findInteractionPath(drug1: string, drug2: string): { path: string[], mechanism: string } | null {
  const graph = buildFullKnowledgeGraph()
  
  // BFS to find path
  const normalizedDrug1 = drug1.toLowerCase().replace(/\s+/g, '')
  const normalizedDrug2 = drug2.toLowerCase().replace(/\s+/g, '')
  
  const startNode = graph.nodes.find(n => 
    n.type === 'drug' && n.label.toLowerCase().replace(/\s+/g, '').includes(normalizedDrug1)
  )
  const endNode = graph.nodes.find(n => 
    n.type === 'drug' && n.label.toLowerCase().replace(/\s+/g, '').includes(normalizedDrug2)
  )
  
  if (!startNode || !endNode) return null
  
  // Build adjacency list
  const adjacency: Map<string, { nodeId: string, edgeType: string }[]> = new Map()
  for (const edge of graph.edges) {
    if (!adjacency.has(edge.source)) adjacency.set(edge.source, [])
    if (!adjacency.has(edge.target)) adjacency.set(edge.target, [])
    adjacency.get(edge.source)!.push({ nodeId: edge.target, edgeType: edge.type })
    adjacency.get(edge.target)!.push({ nodeId: edge.source, edgeType: edge.type })
  }
  
  // BFS
  const queue: { nodeId: string, path: string[], edges: string[] }[] = [
    { nodeId: startNode.id, path: [startNode.label], edges: [] }
  ]
  const visited = new Set<string>([startNode.id])
  
  while (queue.length > 0) {
    const current = queue.shift()!
    
    if (current.nodeId === endNode.id) {
      // Found path - generate mechanism description
      const mechanism = generateMechanismDescription(current.path, current.edges, graph)
      return { path: current.path, mechanism }
    }
    
    const neighbors = adjacency.get(current.nodeId) || []
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor.nodeId)) {
        visited.add(neighbor.nodeId)
        const node = graph.nodes.find(n => n.id === neighbor.nodeId)
        if (node) {
          queue.push({
            nodeId: neighbor.nodeId,
            path: [...current.path, node.label],
            edges: [...current.edges, neighbor.edgeType]
          })
        }
      }
    }
  }
  
  return null
}

function generateMechanismDescription(path: string[], edges: string[], graph: KnowledgeGraph): string {
  if (path.length < 3) {
    return `Direct interaction between ${path[0]} and ${path[path.length - 1]}`
  }
  
  const parts: string[] = []
  for (let i = 0; i < path.length - 1; i++) {
    const edgeType = edges[i] || 'interacts with'
    parts.push(`${path[i]} ${edgeType.replace(/_/g, ' ')} ${path[i + 1]}`)
  }
  
  return parts.join(' → ')
}

/**
 * Get all drugs metabolized by a specific enzyme
 */
export function getDrugsByEnzyme(enzymeId: string): GraphNode[] {
  const graph = buildFullKnowledgeGraph()
  const drugIds = new Set<string>()
  
  for (const edge of graph.edges) {
    if (edge.target === enzymeId && edge.type === 'metabolized_by') {
      drugIds.add(edge.source)
    }
  }
  
  return graph.nodes.filter(n => drugIds.has(n.id))
}

/**
 * Check contraindications for patient conditions
 */
export function checkContraindications(
  medications: string[], 
  conditions: string[]
): { drug: string, condition: string, reason: string }[] {
  const contraindications: { drug: string, condition: string, reason: string }[] = []
  
  const normalizedMeds = medications.map(m => m.toLowerCase())
  const normalizedConditions = conditions.map(c => c.toLowerCase())
  
  // Check metformin + CKD
  if (normalizedMeds.some(m => m.includes('metformin'))) {
    if (normalizedConditions.some(c => c.includes('ckd') || c.includes('kidney'))) {
      contraindications.push({
        drug: 'Metformin',
        condition: 'Chronic Kidney Disease',
        reason: 'Risk of lactic acidosis in severe renal impairment (eGFR < 30). Use with caution if eGFR 30-45.'
      })
    }
  }
  
  // Check NSAIDs + CKD
  const nsaids = ['ibuprofen', 'naproxen', 'aspirin', 'celecoxib']
  const patientNsaids = normalizedMeds.filter(m => nsaids.some(n => m.includes(n)))
  if (patientNsaids.length > 0 && normalizedConditions.some(c => c.includes('ckd') || c.includes('kidney'))) {
    contraindications.push({
      drug: patientNsaids[0],
      condition: 'Chronic Kidney Disease',
      reason: 'NSAIDs can worsen renal function and cause acute kidney injury.'
    })
  }
  
  // Check warfarin + bleeding disorders
  if (normalizedMeds.some(m => m.includes('warfarin'))) {
    if (normalizedConditions.some(c => c.includes('bleed') || c.includes('hemorrh'))) {
      contraindications.push({
        drug: 'Warfarin',
        condition: 'Bleeding Disorder',
        reason: 'Increased risk of life-threatening hemorrhage.'
      })
    }
  }
  
  return contraindications
}

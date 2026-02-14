/**
 * Medical Knowledge Graph
 * Represents drugs, enzymes, conditions, and their relationships
 */

import { INTERACTION_DATABASE, type InteractionEntry } from './interactions-db'

export interface GraphNode {
  id: string
  type: 'drug' | 'enzyme' | 'condition' | 'effect' | 'metabolite'
  label: string
  color: string
  size: number
  data?: Record<string, unknown>
}

export interface GraphEdge {
  source: string
  target: string
  type: 'interacts_with' | 'metabolized_by' | 'inhibits' | 'induces' | 'treats' | 'causes' | 'produces'
  severity?: 'critical' | 'major' | 'moderate' | 'minor'
  label?: string
  color: string
  width: number
}

export interface KnowledgeGraph {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

// Drug-condition relationships
const DRUG_CONDITIONS = [
  { drug: 'warfarin', condition: 'Atrial Fibrillation', type: 'treats' as const },
  { drug: 'warfarin', condition: 'DVT', type: 'treats' as const },
  { drug: 'metoprolol', condition: 'Hypertension', type: 'treats' as const },
  { drug: 'metoprolol', condition: 'Heart Failure', type: 'treats' as const },
  { drug: 'metoprolol', condition: 'Atrial Fibrillation', type: 'treats' as const },
  { drug: 'lisinopril', condition: 'Hypertension', type: 'treats' as const },
  { drug: 'lisinopril', condition: 'Heart Failure', type: 'treats' as const },
  { drug: 'metformin', condition: 'Type 2 Diabetes', type: 'treats' as const },
  { drug: 'furosemide', condition: 'Heart Failure', type: 'treats' as const },
  { drug: 'furosemide', condition: 'Edema', type: 'treats' as const },
  { drug: 'aspirin', condition: 'CAD', type: 'treats' as const },
  { drug: 'sertraline', condition: 'Depression', type: 'treats' as const },
  { drug: 'sertraline', condition: 'Anxiety', type: 'treats' as const },
  { drug: 'atorvastatin', condition: 'Hyperlipidemia', type: 'treats' as const },
  { drug: 'omeprazole', condition: 'GERD', type: 'treats' as const },
  { drug: 'tramadol', condition: 'Pain', type: 'treats' as const },
]

// Color schemes
const COLORS = {
  drug: '#3b82f6',      // blue
  enzyme: '#8b5cf6',    // purple
  condition: '#10b981', // green
  effect: '#f59e0b',    // amber
  interaction: {
    critical: '#ef4444', // red
    major: '#f97316',    // orange
    moderate: '#eab308', // yellow
    minor: '#6b7280',    // gray
  }
}

/**
 * Build a knowledge graph for a set of medications
 */
export function buildMedicationGraph(medications: string[]): KnowledgeGraph {
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  const nodeIds = new Set<string>()
  
  const normalizedMeds = medications.map(m => m.toLowerCase())
  
  // Add drug nodes
  for (const med of medications) {
    const id = `drug-${med.toLowerCase()}`
    if (!nodeIds.has(id)) {
      nodes.push({
        id,
        type: 'drug',
        label: med,
        color: COLORS.drug,
        size: 12,
      })
      nodeIds.add(id)
    }
  }
  
  // Find interactions between medications
  for (const interaction of INTERACTION_DATABASE) {
    const [drug1, drug2] = interaction.drugs
    
    const hasDrug1 = normalizedMeds.some(m => m.includes(drug1) || drug1.includes(m))
    const hasDrug2 = normalizedMeds.some(m => m.includes(drug2) || drug2.includes(m))
    
    if (hasDrug1 && hasDrug2) {
      // Add interaction edge
      edges.push({
        source: `drug-${drug1}`,
        target: `drug-${drug2}`,
        type: 'interacts_with',
        severity: interaction.severity,
        label: interaction.severity.toUpperCase(),
        color: COLORS.interaction[interaction.severity],
        width: interaction.severity === 'critical' ? 4 : interaction.severity === 'major' ? 3 : 2,
      })
      
      // Add clinical effects as nodes
      for (const effect of interaction.clinicalEffects.slice(0, 3)) {
        const effectId = `effect-${effect.toLowerCase().replace(/\s+/g, '-')}`
        if (!nodeIds.has(effectId)) {
          nodes.push({
            id: effectId,
            type: 'effect',
            label: effect,
            color: COLORS.effect,
            size: 8,
          })
          nodeIds.add(effectId)
        }
        
        // Connect drugs to effects
        edges.push({
          source: `drug-${drug1}`,
          target: effectId,
          type: 'causes',
          color: COLORS.interaction[interaction.severity],
          width: 1,
        })
        edges.push({
          source: `drug-${drug2}`,
          target: effectId,
          type: 'causes',
          color: COLORS.interaction[interaction.severity],
          width: 1,
        })
      }
    }
  }
  
  // Add condition relationships
  for (const rel of DRUG_CONDITIONS) {
    if (normalizedMeds.some(m => m.includes(rel.drug) || rel.drug.includes(m))) {
      const conditionId = `condition-${rel.condition.toLowerCase().replace(/\s+/g, '-')}`
      
      if (!nodeIds.has(conditionId)) {
        nodes.push({
          id: conditionId,
          type: 'condition',
          label: rel.condition,
          color: COLORS.condition,
          size: 10,
        })
        nodeIds.add(conditionId)
      }
      
      edges.push({
        source: `drug-${rel.drug}`,
        target: conditionId,
        type: rel.type,
        color: COLORS.condition,
        width: 1,
        label: rel.type,
      })
    }
  }
  
  return { nodes, edges }
}

/**
 * Find the interaction path between two drugs
 */
export function findInteractionPath(drug1: string, drug2: string): {
  path: string[]
  interaction?: InteractionEntry
  sharedEnzymes: string[]
} {
  const d1 = drug1.toLowerCase()
  const d2 = drug2.toLowerCase()
  
  // Check direct interaction
  const directInteraction = INTERACTION_DATABASE.find(i => 
    (i.drugs[0].includes(d1) || d1.includes(i.drugs[0])) &&
    (i.drugs[1].includes(d2) || d2.includes(i.drugs[1]))
  ) || INTERACTION_DATABASE.find(i =>
    (i.drugs[0].includes(d2) || d2.includes(i.drugs[0])) &&
    (i.drugs[1].includes(d1) || d1.includes(i.drugs[1]))
  )
  
  if (directInteraction) {
    return {
      path: [drug1, drug2],
      interaction: directInteraction,
      sharedEnzymes: [],
    }
  }

  return { path: [], sharedEnzymes: [] }
}

/**
 * Get stats about the knowledge graph
 */
export function getGraphStats(graph: KnowledgeGraph) {
  const interactionEdges = graph.edges.filter(e => e.type === 'interacts_with')
  
  return {
    totalNodes: graph.nodes.length,
    drugCount: graph.nodes.filter(n => n.type === 'drug').length,
    enzymeCount: graph.nodes.filter(n => n.type === 'enzyme').length,
    conditionCount: graph.nodes.filter(n => n.type === 'condition').length,
    effectCount: graph.nodes.filter(n => n.type === 'effect').length,
    totalEdges: graph.edges.length,
    interactionCount: interactionEdges.length,
    criticalCount: interactionEdges.filter(e => e.severity === 'critical').length,
    majorCount: interactionEdges.filter(e => e.severity === 'major').length,
    moderateCount: interactionEdges.filter(e => e.severity === 'moderate').length,
  }
}

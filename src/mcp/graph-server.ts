/**
 * Knowledge Graph MCP Server
 * 
 * Provides tools for querying the medical knowledge graph
 * for drug interactions, metabolic pathways, and contraindications.
 */

import type { MCPTool } from './index'
import { buildMedicationGraph, findInteractionPath, getGraphStats } from '@/lib/graph'
import { findLocalInteractions, INTERACTION_DATABASE } from '@/lib/interactions-db'

export interface GraphContext {
  patientMedications?: string[]
  patientConditions?: string[]
}

export const graphTools: MCPTool[] = [
  {
    name: 'query_interactions',
    description: 'Find drug-drug interactions between a list of medications',
    inputSchema: {
      type: 'object',
      properties: {
        medications: {
          type: 'string',
          description: 'Comma-separated list of medication names',
        },
        severity_filter: {
          type: 'string',
          description: 'Minimum severity to return',
          enum: ['critical', 'major', 'moderate', 'minor'],
        },
      },
      required: ['medications'],
    },
    handler: async (params) => {
      const medications = (params.medications as string).split(',').map(m => m.trim())
      const severityFilter = params.severity_filter as string | undefined
      
      let interactions = findLocalInteractions(medications)
      
      if (severityFilter) {
        const severityOrder = { critical: 0, major: 1, moderate: 2, minor: 3 }
        const minSeverity = severityOrder[severityFilter as keyof typeof severityOrder]
        interactions = interactions.filter(i => severityOrder[i.severity] <= minSeverity)
      }
      
      return {
        medicationsChecked: medications,
        interactionsFound: interactions.length,
        interactions: interactions.map(i => ({
          drug1: i.drugs[0],
          drug2: i.drugs[1],
          severity: i.severity,
          description: i.description,
          mechanism: i.mechanism,
          clinicalEffects: i.clinicalEffects,
          management: i.management,
          evidenceLevel: i.evidence,
        })),
      }
    },
  },
  
  {
    name: 'find_path',
    description: 'Find the metabolic or interaction pathway between two drugs',
    inputSchema: {
      type: 'object',
      properties: {
        drug1: {
          type: 'string',
          description: 'First drug name',
        },
        drug2: {
          type: 'string',
          description: 'Second drug name',
        },
      },
      required: ['drug1', 'drug2'],
    },
    handler: async (params) => {
      const drug1 = params.drug1 as string
      const drug2 = params.drug2 as string
      
      const result = findInteractionPath(drug1, drug2)
      
      return {
        drug1,
        drug2,
        pathFound: result.path.length > 0,
        path: result.path,
        directInteraction: result.interaction ? {
          severity: result.interaction.severity,
          description: result.interaction.description,
          mechanism: result.interaction.mechanism,
          management: result.interaction.management,
        } : null,
        sharedEnzymes: result.sharedEnzymes,
        explanation: result.interaction 
          ? `Direct interaction found: ${result.interaction.description}`
          : result.sharedEnzymes.length > 0
          ? `Drugs share metabolic pathway via ${result.sharedEnzymes.join(', ')}`
          : 'No direct interaction or shared pathway found',
      }
    },
  },
  
  {
    name: 'get_drug_info',
    description: 'Get detailed information about a specific drug',
    inputSchema: {
      type: 'object',
      properties: {
        drug_name: {
          type: 'string',
          description: 'Name of the drug',
        },
      },
      required: ['drug_name'],
    },
    handler: async (params) => {
      const drugName = (params.drug_name as string).toLowerCase()
      
      // Find all interactions involving this drug
      const interactions = INTERACTION_DATABASE.filter(i => 
        i.drugs.some(d => d.includes(drugName) || drugName.includes(d))
      )
      
      // Extract interacting drugs
      const interactsWith = interactions.map(i => ({
        drug: i.drugs.find(d => !d.includes(drugName) && !drugName.includes(d)) || i.drugs[1],
        severity: i.severity,
      }))
      
      return {
        drugName: params.drug_name,
        interactionCount: interactions.length,
        criticalInteractions: interactions.filter(i => i.severity === 'critical').length,
        majorInteractions: interactions.filter(i => i.severity === 'major').length,
        interactsWith: interactsWith.slice(0, 10),
        inKnowledgeBase: interactions.length > 0,
      }
    },
  },
  
  {
    name: 'check_contraindications',
    description: 'Check if medications are contraindicated for given conditions',
    inputSchema: {
      type: 'object',
      properties: {
        medications: {
          type: 'string',
          description: 'Comma-separated list of medications',
        },
        conditions: {
          type: 'string',
          description: 'Comma-separated list of conditions',
        },
      },
      required: ['medications', 'conditions'],
    },
    handler: async (params) => {
      const medications = (params.medications as string).split(',').map(m => m.trim().toLowerCase())
      const conditions = (params.conditions as string).split(',').map(c => c.trim().toLowerCase())
      
      // Known contraindications
      const CONTRAINDICATIONS = [
        { drug: 'metformin', condition: 'ckd', reason: 'Risk of lactic acidosis with impaired renal function', severity: 'major' },
        { drug: 'metformin', condition: 'kidney', reason: 'Risk of lactic acidosis with impaired renal function', severity: 'major' },
        { drug: 'metoprolol', condition: 'asthma', reason: 'Beta-blockers may cause bronchospasm', severity: 'major' },
        { drug: 'lisinopril', condition: 'angioedema', reason: 'ACE inhibitors can cause angioedema', severity: 'critical' },
        { drug: 'nsaid', condition: 'ckd', reason: 'NSAIDs can worsen renal function', severity: 'major' },
        { drug: 'ibuprofen', condition: 'ckd', reason: 'NSAIDs can worsen renal function', severity: 'major' },
        { drug: 'warfarin', condition: 'bleeding', reason: 'Anticoagulants increase bleeding risk', severity: 'critical' },
      ]
      
      const findings = []
      
      for (const med of medications) {
        for (const cond of conditions) {
          const contra = CONTRAINDICATIONS.find(c => 
            (med.includes(c.drug) || c.drug.includes(med)) &&
            (cond.includes(c.condition) || c.condition.includes(cond))
          )
          
          if (contra) {
            findings.push({
              medication: med,
              condition: cond,
              contraindicated: true,
              severity: contra.severity,
              reason: contra.reason,
            })
          }
        }
      }
      
      return {
        medicationsChecked: medications,
        conditionsChecked: conditions,
        contraindicationsFound: findings.length,
        findings,
        recommendation: findings.length > 0 
          ? 'Review flagged contraindications with prescriber'
          : 'No contraindications found in knowledge base',
      }
    },
  },
  
  {
    name: 'build_patient_graph',
    description: 'Build a knowledge graph visualization for a patient\'s medications',
    inputSchema: {
      type: 'object',
      properties: {
        medications: {
          type: 'string',
          description: 'Comma-separated list of medications',
        },
      },
      required: ['medications'],
    },
    handler: async (params) => {
      const medications = (params.medications as string).split(',').map(m => m.trim())
      
      const graph = buildMedicationGraph(medications)
      const stats = getGraphStats(graph)
      
      return {
        medications,
        graph: {
          nodeCount: graph.nodes.length,
          edgeCount: graph.edges.length,
          nodes: graph.nodes,
          edges: graph.edges,
        },
        stats,
        summary: `Graph contains ${stats.drugCount} drugs, ${stats.enzymeCount} enzymes, ${stats.conditionCount} conditions, and ${stats.interactionCount} interactions (${stats.criticalCount} critical, ${stats.majorCount} major)`,
      }
    },
  },
]

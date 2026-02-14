// @ts-nocheck
/**
 * MCP (Model Context Protocol) Server for MedSync AI
 * 
 * This provides an MCP-compatible interface for AI assistants to interact
 * with medication reconciliation capabilities.
 * 
 * Tools exposed:
 * - analyze_medications: Run full reconciliation analysis
 * - check_interactions: Check for drug-drug interactions
 * - get_drug_info: Get detailed drug information from RxNav
 * - search_evidence: Search clinical evidence for drug combinations
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import { getRxCui, getDrugInfo, searchDrugNames } from '../src/lib/rxnav'
import { searchPubMedForEvidence, getInteractionEvidence } from '../src/lib/openevidence'
import { checkInteractionsBetweenDrugs } from '../src/lib/openfda'

// Create the MCP server
const server = new Server(
  {
    name: 'medrec-ai',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
)

// Define available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'check_drug_interactions',
        description: 'Check for drug-drug interactions between a list of medications using NIH RxNav database',
        inputSchema: {
          type: 'object' as const,
          properties: {
            medications: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of medication names to check for interactions',
            },
          },
          required: ['medications'],
        },
      },
      {
        name: 'get_drug_info',
        description: 'Get detailed information about a drug including therapeutic class and ingredients',
        inputSchema: {
          type: 'object' as const,
          properties: {
            drugName: {
              type: 'string',
              description: 'Name of the drug to look up',
            },
          },
          required: ['drugName'],
        },
      },
      {
        name: 'search_clinical_evidence',
        description: 'Search PubMed and FDA databases for clinical evidence about drug interactions or effects',
        inputSchema: {
          type: 'object' as const,
          properties: {
            drug1: {
              type: 'string',
              description: 'First drug name',
            },
            drug2: {
              type: 'string',
              description: 'Second drug name (optional)',
            },
          },
          required: ['drug1'],
        },
      },
      {
        name: 'search_drug_names',
        description: 'Search for drug names matching a query (autocomplete)',
        inputSchema: {
          type: 'object' as const,
          properties: {
            query: {
              type: 'string',
              description: 'Partial drug name to search',
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'analyze_reconciliation',
        description: 'Perform a full medication reconciliation analysis comparing discharge and previous medications',
        inputSchema: {
          type: 'object' as const,
          properties: {
            dischargeMedications: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  dosage: { type: 'string' },
                  frequency: { type: 'string' },
                },
              },
              description: 'Medications prescribed at discharge',
            },
            previousMedications: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  dosage: { type: 'string' },
                  frequency: { type: 'string' },
                },
              },
              description: 'Medications patient was taking before admission',
            },
            patientConditions: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of patient conditions/diagnoses',
            },
          },
          required: ['dischargeMedications'],
        },
      },
    ],
  }
})

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params

  try {
    switch (name) {
      case 'check_drug_interactions': {
        const { medications } = args as { medications: string[] }
        const interactions = await checkInteractionsBetweenDrugs(medications)
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                medicationsChecked: medications,
                interactionsFound: interactions.length,
                interactions: interactions.map(i => ({
                  drug1: i.drug1,
                  drug2: i.drug2,
                  severity: i.severity,
                  description: i.description,
                  source: i.source,
                })),
              }, null, 2),
            },
          ],
        }
      }

      case 'get_drug_info': {
        const { drugName } = args as { drugName: string }
        const rxcui = await getRxCui(drugName)
        
        if (!rxcui) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  success: false,
                  error: `Drug "${drugName}" not found in RxNav database`,
                }),
              },
            ],
          }
        }
        
        const info = await getDrugInfo(rxcui.rxcui)
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                drug: {
                  name: rxcui.name,
                  rxcui: rxcui.rxcui,
                  therapeuticClasses: info?.classes || [],
                  ingredients: info?.ingredients || [],
                },
              }, null, 2),
            },
          ],
        }
      }

      case 'search_clinical_evidence': {
        const { drug1, drug2 } = args as { drug1: string; drug2?: string }
        
        let evidence
        if (drug2) {
          evidence = await getInteractionEvidence(drug1, drug2)
        } else {
          evidence = {
            citations: await searchPubMedForEvidence(drug1, ''),
            adverseEvents: [],
            fdaWarnings: [],
            evidenceSummary: `Evidence search for ${drug1}`,
          }
        }
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                drugs: drug2 ? [drug1, drug2] : [drug1],
                citationsFound: evidence.citations.length,
                citations: evidence.citations.slice(0, 5).map(c => ({
                  title: c.title,
                  source: c.source,
                  url: c.url,
                  evidenceLevel: c.evidenceLevel,
                })),
                adverseEvents: evidence.adverseEvents.slice(0, 10),
                fdaWarnings: evidence.fdaWarnings,
                summary: evidence.evidenceSummary,
              }, null, 2),
            },
          ],
        }
      }

      case 'search_drug_names': {
        const { query } = args as { query: string }
        const suggestions = await searchDrugNames(query)
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                query,
                suggestions,
              }, null, 2),
            },
          ],
        }
      }

      case 'analyze_reconciliation': {
        const { dischargeMedications, previousMedications, patientConditions } = args as {
          dischargeMedications: Array<{ name: string; dosage: string; frequency: string }>
          previousMedications?: Array<{ name: string; dosage: string; frequency: string }>
          patientConditions?: string[]
        }
        
        // Get all medication names
        const allMeds = [
          ...dischargeMedications.map(m => m.name),
          ...(previousMedications || []).map(m => m.name),
        ]
        
        // Check interactions
        const interactions = await checkInteractionsBetweenDrugs([...new Set(allMeds)])
        
        // Find discrepancies
        const discrepancies: Array<{
          medication: string
          type: string
          previous?: string
          current?: string
        }> = []
        
        // Check for new medications
        for (const med of dischargeMedications) {
          const prev = (previousMedications || []).find(
            p => p.name.toLowerCase() === med.name.toLowerCase()
          )
          if (!prev) {
            discrepancies.push({ medication: med.name, type: 'new' })
          } else if (prev.dosage !== med.dosage) {
            discrepancies.push({
              medication: med.name,
              type: 'dose-change',
              previous: prev.dosage,
              current: med.dosage,
            })
          }
        }
        
        // Check for stopped medications
        for (const med of previousMedications || []) {
          const discharge = dischargeMedications.find(
            d => d.name.toLowerCase() === med.name.toLowerCase()
          )
          if (!discharge) {
            discrepancies.push({ medication: med.name, type: 'stopped' })
          }
        }
        
        // Calculate risk
        const hasCritical = interactions.some(i => i.severity === 'critical')
        const hasMajor = interactions.some(i => i.severity === 'major')
        const riskLevel = hasCritical ? 'critical' : hasMajor ? 'high' : interactions.length > 0 ? 'medium' : 'low'
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                summary: {
                  riskLevel,
                  interactionCount: interactions.length,
                  discrepancyCount: discrepancies.length,
                  medicationsAnalyzed: allMeds.length,
                },
                interactions: interactions.map(i => ({
                  drugs: [i.drug1, i.drug2],
                  severity: i.severity,
                  description: i.description,
                })),
                discrepancies,
                recommendations: [
                  ...(hasCritical ? ['URGENT: Review critical drug interactions with pharmacist'] : []),
                  ...(hasMajor ? ['Review major interactions before patient discharge'] : []),
                  ...discrepancies
                    .filter(d => d.type === 'stopped')
                    .map(d => `Verify intentional discontinuation of ${d.medication}`),
                  ...discrepancies
                    .filter(d => d.type === 'dose-change')
                    .map(d => `Confirm dose change for ${d.medication}: ${d.previous} → ${d.current}`),
                ],
              }, null, 2),
            },
          ],
        }
      }

      default:
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: `Unknown tool: ${name}` }),
            },
          ],
          isError: true,
        }
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: 'Tool execution failed',
            details: error instanceof Error ? error.message : String(error),
          }),
        },
      ],
      isError: true,
    }
  }
})

// Start the server
async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error('MedSync AI MCP server running on stdio')
}

main().catch(console.error)

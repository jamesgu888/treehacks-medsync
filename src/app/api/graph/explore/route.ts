import { NextRequest, NextResponse } from 'next/server'
import { 
  getSubgraphForMedications, 
  buildFullKnowledgeGraph,
  findInteractionPath,
  getDrugsByEnzyme 
} from '@/lib/knowledge-graph'
import { findLocalInteractions } from '@/lib/interactions-db'

/**
 * POST /api/graph/explore
 * Get a subgraph for a patient's medications with interaction data
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { medications, includeConditions = true, includeEnzymes = true } = body as {
      medications: string[]
      includeConditions?: boolean
      includeEnzymes?: boolean
    }
    
    if (!medications || !Array.isArray(medications) || medications.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'At least 1 medication is required'
      }, { status: 400 })
    }
    
    // Get the subgraph for these medications
    const subgraph = getSubgraphForMedications(medications)
    
    // Get interactions from the local database
    const interactions = findLocalInteractions(medications)
    
    // Add interaction edges to the graph
    const interactionEdges = interactions.map((int, idx) => {
      // Find the drug nodes
      const drug1Node = subgraph.nodes.find(n => 
        n.type === 'drug' && n.label.toLowerCase().includes(int.drugs[0].toLowerCase())
      )
      const drug2Node = subgraph.nodes.find(n => 
        n.type === 'drug' && n.label.toLowerCase().includes(int.drugs[1].toLowerCase())
      )
      
      if (drug1Node && drug2Node) {
        return {
          id: `interaction-${idx}`,
          source: drug1Node.id,
          target: drug2Node.id,
          type: 'interacts_with' as const,
          properties: {
            description: int.description,
            mechanism: int.mechanism,
            management: int.management,
            clinicalEffects: int.clinicalEffects
          },
          severity: int.severity,
          color: int.severity === 'critical' ? '#DC2626' :
                 int.severity === 'major' ? '#F97316' :
                 int.severity === 'moderate' ? '#EAB308' : '#3B82F6',
          label: int.severity
        }
      }
      return null
    }).filter(Boolean)
    
    // Merge interaction edges (avoiding duplicates)
    const existingEdgeKeys = new Set(subgraph.edges.map(e => `${e.source}-${e.target}`))
    for (const edge of interactionEdges) {
      if (edge && !existingEdgeKeys.has(`${edge.source}-${edge.target}`)) {
        subgraph.edges.push(edge as any)
      }
    }
    
    // Calculate graph statistics
    const stats = {
      totalNodes: subgraph.nodes.length,
      drugNodes: subgraph.nodes.filter(n => n.type === 'drug').length,
      enzymeNodes: subgraph.nodes.filter(n => n.type === 'enzyme').length,
      conditionNodes: subgraph.nodes.filter(n => n.type === 'condition').length,
      transporterNodes: subgraph.nodes.filter(n => n.type === 'transporter').length,
      totalEdges: subgraph.edges.length,
      interactionCount: interactions.length,
      criticalInteractions: interactions.filter(i => i.severity === 'critical').length,
      majorInteractions: interactions.filter(i => i.severity === 'major').length
    }
    
    return NextResponse.json({
      success: true,
      graph: subgraph,
      interactions: interactions.map(i => ({
        drug1: i.drugs[0],
        drug2: i.drugs[1],
        severity: i.severity,
        description: i.description,
        mechanism: i.mechanism,
        management: i.management,
        clinicalEffects: i.clinicalEffects
      })),
      stats
    })
  } catch (error) {
    console.error('[GraphExplore] Error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to build knowledge graph'
    }, { status: 500 })
  }
}

/**
 * GET /api/graph/explore
 * Get the full knowledge graph
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const enzymeId = searchParams.get('enzyme')
    
    if (enzymeId) {
      // Get drugs by enzyme
      const drugs = getDrugsByEnzyme(enzymeId)
      return NextResponse.json({
        success: true,
        enzyme: enzymeId,
        drugs: drugs.map(d => ({
          id: d.id,
          label: d.label,
          properties: d.properties
        }))
      })
    }
    
    // Return full graph (limited for performance)
    const fullGraph = buildFullKnowledgeGraph()
    
    return NextResponse.json({
      success: true,
      graph: {
        nodes: fullGraph.nodes.slice(0, 100),
        edges: fullGraph.edges.slice(0, 200)
      },
      stats: {
        totalNodes: fullGraph.nodes.length,
        totalEdges: fullGraph.edges.length
      }
    })
  } catch (error) {
    console.error('[GraphExplore] Error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch knowledge graph'
    }, { status: 500 })
  }
}

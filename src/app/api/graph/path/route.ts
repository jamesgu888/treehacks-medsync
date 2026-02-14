import { NextRequest, NextResponse } from 'next/server'
import { findInteractionPath, DRUGS } from '@/lib/knowledge-graph'
import { findLocalInteractions } from '@/lib/interactions-db'

/**
 * POST /api/graph/path
 * Find the interaction path between two drugs
 * Shows the mechanism: Drug A → Enzyme X → Drug B
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { drug1, drug2 } = body as {
      drug1: string
      drug2: string
    }
    
    if (!drug1 || !drug2) {
      return NextResponse.json({
        success: false,
        error: 'Both drug1 and drug2 are required'
      }, { status: 400 })
    }
    
    // First check for direct interaction in our database
    const directInteractions = findLocalInteractions([drug1, drug2])
    
    // Find the graph path
    const pathResult = findInteractionPath(drug1, drug2)
    
    // Find shared enzymes
    const normalizedDrug1 = drug1.toLowerCase()
    const normalizedDrug2 = drug2.toLowerCase()
    
    const drug1Node = DRUGS.find(d => d.label.toLowerCase().includes(normalizedDrug1) || normalizedDrug1.includes(d.label.toLowerCase()))
    const drug2Node = DRUGS.find(d => d.label.toLowerCase().includes(normalizedDrug2) || normalizedDrug2.includes(d.label.toLowerCase()))
    
    const sharedEnzymes: Array<{
      enzyme: string
      fullName: string
      drug1Role: string
      drug2Role: string
      description: string
    }> = []

    // Build a comprehensive interaction mechanism
    let mechanismSummary = ''

    if (directInteractions.length > 0) {
      const interaction = directInteractions[0]
      mechanismSummary = interaction.mechanism
    } else if (pathResult) {
      mechanismSummary = pathResult.mechanism
    } else {
      mechanismSummary = 'No direct interaction mechanism identified through known pathways.'
    }
    
    return NextResponse.json({
      success: true,
      drug1: drug1Node?.label || drug1,
      drug2: drug2Node?.label || drug2,
      directInteraction: directInteractions.length > 0 ? {
        severity: directInteractions[0].severity,
        description: directInteractions[0].description,
        mechanism: directInteractions[0].mechanism,
        management: directInteractions[0].management,
        clinicalEffects: directInteractions[0].clinicalEffects
      } : null,
      path: pathResult ? {
        nodes: pathResult.path,
        mechanism: pathResult.mechanism
      } : null,
      sharedEnzymes,
      mechanismSummary,
      interactionFound: directInteractions.length > 0 || sharedEnzymes.length > 0
    })
  } catch (error) {
    console.error('[GraphPath] Error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to find interaction path'
    }, { status: 500 })
  }
}

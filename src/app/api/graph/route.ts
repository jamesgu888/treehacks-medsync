import { NextRequest, NextResponse } from 'next/server'
import { buildMedicationGraph, findInteractionPath, getGraphStats } from '@/lib/graph'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const medications = searchParams.get('medications')
  const action = searchParams.get('action') || 'graph'
  
  if (!medications) {
    return NextResponse.json(
      { error: 'Missing medications parameter' },
      { status: 400 }
    )
  }
  
  const medList = medications.split(',').map(m => m.trim()).filter(Boolean)
  
  if (medList.length === 0) {
    return NextResponse.json(
      { error: 'No valid medications provided' },
      { status: 400 }
    )
  }
  
  try {
    if (action === 'path') {
      // Find path between two drugs
      if (medList.length !== 2) {
        return NextResponse.json(
          { error: 'Path action requires exactly 2 medications' },
          { status: 400 }
        )
      }
      
      const pathResult = findInteractionPath(medList[0], medList[1])
      return NextResponse.json({ success: true, ...pathResult })
    }
    
    // Default: build graph
    const graph = buildMedicationGraph(medList)
    const stats = getGraphStats(graph)
    
    return NextResponse.json({
      success: true,
      graph,
      stats,
      medications: medList,
    })
  } catch (error) {
    console.error('Graph API error:', error)
    return NextResponse.json(
      { error: 'Failed to build graph', details: String(error) },
      { status: 500 }
    )
  }
}

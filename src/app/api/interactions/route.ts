import { NextRequest, NextResponse } from 'next/server'
import { checkInteractionsBetweenDrugs } from '@/lib/openfda'

/**
 * POST /api/interactions
 * Check for drug-drug interactions between a list of medications
 *
 * Uses live APIs:
 * - OpenFDA Drug Label API: FDA-approved labels with documented interactions
 * - OpenFDA FAERS: real-world adverse event report counts
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { medications } = body as { medications: string[] }

    if (!medications || !Array.isArray(medications) || medications.length < 2) {
      return NextResponse.json({
        success: false,
        error: 'At least 2 medications are required'
      }, { status: 400 })
    }

    // Get interactions from live OpenFDA APIs (drug labels + FAERS adverse events)
    const fdaInteractions = await checkInteractionsBetweenDrugs(medications)

    const interactions = fdaInteractions.map(i => ({
      drug1: i.drug1,
      drug2: i.drug2,
      severity: i.severity,
      description: i.description,
      source: i.source,
      adverseEventCount: i.adverseEventCount,
      topAdverseEvents: i.topAdverseEvents,
    }))

    // Calculate overall risk
    const hasCritical = interactions.some(i => i.severity === 'critical')
    const hasMajor = interactions.some(i => i.severity === 'major')
    const hasModerate = interactions.some(i => i.severity === 'moderate')

    const riskLevel = hasCritical ? 'critical'
      : hasMajor ? 'high'
      : hasModerate ? 'medium'
      : 'low'

    const riskScore = Math.min(100,
      interactions.reduce((score, i) => {
        switch (i.severity) {
          case 'critical': return score + 30
          case 'major': return score + 20
          case 'moderate': return score + 10
          case 'minor': return score + 5
          default: return score
        }
      }, 10)
    )

    return NextResponse.json({
      success: true,
      medicationsChecked: medications,
      interactionCount: interactions.length,
      riskLevel,
      riskScore,
      interactions,
    })
  } catch (error) {
    console.error('Interaction check error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to check interactions'
    }, { status: 500 })
  }
}

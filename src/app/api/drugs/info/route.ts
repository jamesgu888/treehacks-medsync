import { NextRequest, NextResponse } from 'next/server'
import { getDrugLabel, getDrugAdverseStats, getAdverseEvents } from '@/lib/openfda'
import { getRxCui, getDrugInfo } from '@/lib/rxnav'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const drugName = searchParams.get('name')
  const includeAdverse = searchParams.get('adverse') === 'true'
  
  if (!drugName) {
    return NextResponse.json(
      { error: 'Missing drug name parameter' },
      { status: 400 }
    )
  }
  
  try {
    // Fetch data from multiple sources in parallel
    const [label, rxcuiResult] = await Promise.all([
      getDrugLabel(drugName),
      getRxCui(drugName),
    ])
    
    // Get RxNorm drug info if we have an RxCUI
    let rxnormInfo = null
    if (rxcuiResult) {
      rxnormInfo = await getDrugInfo(rxcuiResult.rxcui)
    }
    
    // Optionally get adverse event stats
    let adverseStats = null
    let recentAdverseEvents = null
    if (includeAdverse) {
      [adverseStats, recentAdverseEvents] = await Promise.all([
        getDrugAdverseStats(drugName),
        getAdverseEvents(drugName, 5),
      ])
    }
    
    return NextResponse.json({
      success: true,
      drug: {
        name: drugName,
        rxcui: rxcuiResult?.rxcui,
        rxnormName: rxcuiResult?.name,
        
        // OpenFDA label data
        label: label ? {
          brandName: label.brandName,
          genericName: label.genericName,
          manufacturer: label.manufacturer,
          route: label.route,
          activeIngredients: label.activeIngredients,
          warnings: label.warnings?.slice(0, 3),
          adverseReactions: label.adverseReactions?.slice(0, 3),
          drugInteractions: label.drugInteractions?.slice(0, 3),
          contraindications: label.contraindications?.slice(0, 3),
          indications: label.indications?.slice(0, 3),
          boxedWarning: label.boxedWarning,
        } : null,
        
        // RxNorm classification data
        classification: rxnormInfo ? {
          name: rxnormInfo.name,
          classes: rxnormInfo.classes,
          ingredients: rxnormInfo.ingredients,
        } : null,
        
        // Adverse event statistics
        adverseStats: adverseStats,
        recentAdverseEvents: recentAdverseEvents,
      },
    })
  } catch (error) {
    console.error('Drug info API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch drug information', details: String(error) },
      { status: 500 }
    )
  }
}

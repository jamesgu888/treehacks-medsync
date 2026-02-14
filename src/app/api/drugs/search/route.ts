import { NextRequest, NextResponse } from 'next/server'
import { searchDrugNames, getRxCui, getDrugInfo } from '@/lib/rxnav'

/**
 * GET /api/drugs/search?q=<query>
 * Search for drug names using RxNav's approximate term matching
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')
  
  if (!query || query.length < 2) {
    return NextResponse.json({
      success: false,
      error: 'Query must be at least 2 characters'
    }, { status: 400 })
  }
  
  try {
    const names = await searchDrugNames(query)
    
    return NextResponse.json({
      success: true,
      query,
      results: names,
      count: names.length
    })
  } catch (error) {
    console.error('Drug search error:', error)
    return NextResponse.json({
      success: false,
      error: 'Search failed'
    }, { status: 500 })
  }
}

/**
 * POST /api/drugs/info
 * Get detailed drug information
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { drugName } = body
    
    if (!drugName) {
      return NextResponse.json({
        success: false,
        error: 'Drug name is required'
      }, { status: 400 })
    }
    
    const rxcui = await getRxCui(drugName)
    
    if (!rxcui) {
      return NextResponse.json({
        success: false,
        error: `Drug "${drugName}" not found in RxNav database`
      }, { status: 404 })
    }
    
    const info = await getDrugInfo(rxcui.rxcui)
    
    return NextResponse.json({
      success: true,
      drug: {
        name: rxcui.name,
        rxcui: rxcui.rxcui,
        therapeuticClasses: info?.classes || [],
        ingredients: info?.ingredients || []
      }
    })
  } catch (error) {
    console.error('Drug info error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to get drug information'
    }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'

const PUBMED_BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'

interface PubMedPair {
  drug1: string
  drug2: string
}

async function fetchCitations(drug1: string, drug2: string) {
  try {
    // Require both drugs in title/abstract and use MeSH "Drug Interactions" for high relevance
    const tiab = `(${drug1}[tiab] AND ${drug2}[tiab])`
    const mesh = `"Drug Interactions"[MeSH]`
    const specific = `("drug interaction" OR "drug-drug interaction" OR "coadministration" OR "concomitant" OR "comedication")`
    const query = `${tiab} AND (${mesh} OR ${specific})`
    const searchUrl = `${PUBMED_BASE}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=10&retmode=json&sort=relevance`

    const searchRes = await fetch(searchUrl)
    if (!searchRes.ok) return []

    const searchData = await searchRes.json()
    const pmids: string[] = searchData?.esearchresult?.idlist || []
    if (pmids.length === 0) return []

    const summaryUrl = `${PUBMED_BASE}/esummary.fcgi?db=pubmed&id=${pmids.join(',')}&retmode=json`
    const summaryRes = await fetch(summaryUrl)
    if (!summaryRes.ok) return []

    const summaryData = await summaryRes.json()

    return pmids
      .map(pmid => {
        const a = summaryData?.result?.[pmid]
        if (!a) return null
        const authors = (a.authors || []).slice(0, 3).map((x: { name: string }) => x.name).join(', ')
        const etAl = a.authors?.length > 3 ? ' et al.' : ''
        return {
          id: `pubmed-${pmid}`,
          title: a.title || 'Untitled',
          source: a.source || 'PubMed',
          url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
          publicationDate: a.pubdate || undefined,
          evidenceLevel: (a.pubtype || []).some((t: string) =>
            t.includes('Meta-Analysis') || t.includes('Randomized Controlled Trial') || t.includes('Systematic Review')
          ) ? 'high' : (a.pubtype || []).some((t: string) =>
            t.includes('Clinical Trial') || t.includes('Review') || t.includes('Comparative Study')
          ) ? 'moderate' : 'low',
          citation: `${authors}${etAl}. ${a.title} ${a.source}. ${a.pubdate}.`,
        }
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

/**
 * POST /api/pubmed
 * Fetch PubMed citations for a batch of drug pairs (server-side to avoid CORS).
 * Processes sequentially with delays to respect PubMed rate limits.
 */
export async function POST(request: NextRequest) {
  try {
    const { pairs } = await request.json() as { pairs: PubMedPair[] }

    if (!pairs || !Array.isArray(pairs) || pairs.length === 0) {
      return NextResponse.json({ results: [] })
    }

    // Process up to 10 pairs sequentially with 500ms delay between each
    const limit = Math.min(pairs.length, 10)
    const results: Record<string, unknown[]> = {}

    for (let i = 0; i < limit; i++) {
      if (i > 0) await new Promise(r => setTimeout(r, 500))
      const { drug1, drug2 } = pairs[i]
      const key = `${drug1}+${drug2}`
      results[key] = await fetchCitations(drug1, drug2)
    }

    return NextResponse.json({ results })
  } catch {
    return NextResponse.json({ results: {} })
  }
}

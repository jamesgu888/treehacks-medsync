/**
 * OpenEvidence API Integration
 * Provides clinical evidence citations for drug interaction recommendations
 * 
 * Note: OpenEvidence API requires an API key from their developer portal.
 * For TreeHacks demo, we implement a hybrid approach:
 * - When API key available: Use real OpenEvidence data
 * - Fallback: Use NIH PubMed and DailyMed for evidence citations
 */

const OPENEVIDENCE_BASE_URL = 'https://api.openevidence.com/v1'
const PUBMED_BASE_URL = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'
const DAILYMED_BASE_URL = 'https://dailymed.nlm.nih.gov/dailymed/services/v2'

export interface ClinicalEvidence {
  id: string
  title: string
  summary: string
  source: 'OpenEvidence' | 'PubMed' | 'DailyMed' | 'FDA' | 'ClinicalTrials'
  url: string
  publicationDate?: string
  evidenceLevel: 'high' | 'moderate' | 'low'
  relevanceScore: number
  citation?: string
}

export interface DrugLabel {
  name: string
  manufacturer: string
  warnings: string[]
  contraindications: string[]
  interactions: string[]
  blackBoxWarning?: string
  prescribingInfo?: string
}

/**
 * Search OpenEvidence for clinical evidence on a drug interaction
 */
export async function searchOpenEvidence(
  drug1: string,
  drug2: string
): Promise<ClinicalEvidence[]> {
  const apiKey = process.env.OPENEVIDENCE_API_KEY
  
  // If we have an OpenEvidence API key, use their API
  if (apiKey) {
    try {
      const response = await fetch(
        `${OPENEVIDENCE_BASE_URL}/search?query=${encodeURIComponent(`${drug1} ${drug2} interaction`)}&limit=5`,
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )
      
      if (response.ok) {
        const data = await response.json()
        return parseOpenEvidenceResponse(data)
      }
    } catch (error) {
      console.error('OpenEvidence API error:', error)
    }
  }
  
  // Fallback to PubMed search
  return searchPubMedForEvidence(drug1, drug2)
}

/**
 * Search PubMed for clinical evidence (free, no API key needed)
 */
export async function searchPubMedForEvidence(
  drug1: string,
  drug2: string
): Promise<ClinicalEvidence[]> {
  try {
    // Search PubMed for drug interaction studies (simple query without field qualifiers for reliability)
    const query = `(${drug1}) AND (${drug2}) AND (interaction OR adverse OR drug-drug)`
    const searchUrl = `${PUBMED_BASE_URL}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=5&retmode=json&sort=relevance`

    const searchResponse = await fetch(searchUrl, { signal: AbortSignal.timeout(8000) })
    if (!searchResponse.ok) return []

    const searchData = await searchResponse.json()
    const pmids = searchData.esearchresult?.idlist || []

    if (pmids.length === 0) return []

    // Fetch article summaries
    const summaryUrl = `${PUBMED_BASE_URL}/esummary.fcgi?db=pubmed&id=${pmids.join(',')}&retmode=json`
    const summaryResponse = await fetch(summaryUrl, { signal: AbortSignal.timeout(8000) })
    if (!summaryResponse.ok) return []

    const summaryData = await summaryResponse.json()
    const results: ClinicalEvidence[] = []

    for (const pmid of pmids) {
      const article = summaryData.result?.[pmid]
      if (article) {
        results.push({
          id: `pubmed-${pmid}`,
          title: article.title || 'Untitled',
          summary: article.source || '',
          source: 'PubMed',
          url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
          publicationDate: article.pubdate,
          evidenceLevel: determineEvidenceLevel(article),
          relevanceScore: 0.8,
          citation: formatPubMedCitation(article)
        })
      }
    }

    return results
  } catch (error) {
    console.error('PubMed search error:', error)
    return []
  }
}

/**
 * Get FDA drug label information from DailyMed
 */
export async function getDrugLabel(drugName: string): Promise<DrugLabel | null> {
  try {
    // Search for the drug
    const searchUrl = `${DAILYMED_BASE_URL}/spls.json?drug_name=${encodeURIComponent(drugName)}&pagesize=1`
    const searchResponse = await fetch(searchUrl)
    
    if (!searchResponse.ok) return null
    
    const searchData = await searchResponse.json()
    const spls = searchData.data || []
    
    if (spls.length === 0) return null
    
    // Get full label
    const setid = spls[0].setid
    const labelUrl = `${DAILYMED_BASE_URL}/spls/${setid}.json`
    const labelResponse = await fetch(labelUrl)
    
    if (!labelResponse.ok) return null
    
    const labelData = await labelResponse.json()
    
    return {
      name: labelData.data?.title || drugName,
      manufacturer: labelData.data?.author || 'Unknown',
      warnings: extractSection(labelData, 'warnings') || [],
      contraindications: extractSection(labelData, 'contraindications') || [],
      interactions: extractSection(labelData, 'drug_interactions') || [],
      blackBoxWarning: labelData.data?.boxed_warning,
      prescribingInfo: `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setid}`
    }
  } catch (error) {
    console.error('DailyMed API error:', error)
    return null
  }
}

/**
 * Get FDA adverse event reports for a drug combination
 */
export async function getFDAAdverseEvents(
  drug1: string,
  drug2: string
): Promise<Array<{reaction: string; count: number; serious: boolean}>> {
  try {
    // FDA OpenFDA API is free and requires no key for limited requests
    const query = `patient.drug.medicinalproduct:"${drug1}"+AND+patient.drug.medicinalproduct:"${drug2}"`
    const url = `https://api.fda.gov/drug/event.json?search=${query}&count=patient.reaction.reactionmeddrapt.exact&limit=10`
    
    const response = await fetch(url)
    if (!response.ok) return []
    
    const data = await response.json()
    
    return (data.results || []).map((r: { term: string; count: number }) => ({
      reaction: r.term,
      count: r.count,
      serious: isReactionSerious(r.term)
    }))
  } catch (error) {
    console.error('FDA adverse events API error:', error)
    return []
  }
}

/**
 * Get comprehensive evidence for a drug interaction
 */
export async function getInteractionEvidence(
  drug1: string,
  drug2: string
): Promise<{
  citations: ClinicalEvidence[]
  fdaWarnings: string[]
  adverseEvents: Array<{reaction: string; count: number; serious: boolean}>
  evidenceSummary: string
}> {
  // Fetch PubMed and FDA adverse events in parallel (these are reliable)
  // DailyMed labels are optional and slow — fetch separately with a short timeout
  const [pubmedEvidence, fdaEvents] = await Promise.all([
    searchPubMedForEvidence(drug1, drug2).catch(() => [] as ClinicalEvidence[]),
    getFDAAdverseEvents(drug1, drug2).catch(() => [] as Array<{reaction: string; count: number; serious: boolean}>),
  ])

  // Try DailyMed labels with a short timeout — don't let them block the response
  let fdaWarnings: string[] = []
  try {
    const labelPromise = Promise.all([
      getDrugLabel(drug1).catch(() => null),
      getDrugLabel(drug2).catch(() => null),
    ])
    const timeoutPromise = new Promise<[null, null]>(resolve =>
      setTimeout(() => resolve([null, null]), 5000)
    )
    const [drug1Label, drug2Label] = await Promise.race([labelPromise, timeoutPromise])

    if (drug1Label?.blackBoxWarning) fdaWarnings.push(`${drug1}: ${drug1Label.blackBoxWarning}`)
    if (drug2Label?.blackBoxWarning) fdaWarnings.push(`${drug2}: ${drug2Label.blackBoxWarning}`)

    const interactionWarnings = [
      ...(drug1Label?.interactions || []).filter(i => i.toLowerCase().includes(drug2.toLowerCase())),
      ...(drug2Label?.interactions || []).filter(i => i.toLowerCase().includes(drug1.toLowerCase()))
    ]
    fdaWarnings.push(...interactionWarnings)
  } catch {
    // DailyMed is optional — continue without it
  }

  fdaWarnings = [...new Set(fdaWarnings)]
  const evidenceSummary = generateEvidenceSummary(pubmedEvidence, fdaEvents, fdaWarnings)

  return {
    citations: pubmedEvidence,
    fdaWarnings,
    adverseEvents: fdaEvents,
    evidenceSummary
  }
}

// Helper functions

function parseOpenEvidenceResponse(data: { results?: Array<{
  id: string
  title: string
  summary: string
  url: string
  publication_date?: string
  evidence_level?: string
  score?: number
}> }): ClinicalEvidence[] {
  return (data.results || []).map(r => ({
    id: r.id,
    title: r.title,
    summary: r.summary,
    source: 'OpenEvidence' as const,
    url: r.url,
    publicationDate: r.publication_date,
    evidenceLevel: mapEvidenceLevel(r.evidence_level),
    relevanceScore: r.score || 0.5
  }))
}

function determineEvidenceLevel(article: { 
  pubtype?: string[]
  source?: string 
}): 'high' | 'moderate' | 'low' {
  const pubTypes = article.pubtype || []
  
  if (pubTypes.some((t: string) => 
    t.includes('Randomized Controlled Trial') || 
    t.includes('Meta-Analysis') ||
    t.includes('Systematic Review')
  )) {
    return 'high'
  }
  
  if (pubTypes.some((t: string) => 
    t.includes('Clinical Trial') ||
    t.includes('Comparative Study')
  )) {
    return 'moderate'
  }
  
  return 'low'
}

function mapEvidenceLevel(level?: string): 'high' | 'moderate' | 'low' {
  if (!level) return 'moderate'
  const lower = level.toLowerCase()
  if (lower.includes('high') || lower.includes('strong')) return 'high'
  if (lower.includes('low') || lower.includes('weak')) return 'low'
  return 'moderate'
}

function formatPubMedCitation(article: {
  authors?: Array<{ name: string }>
  title?: string
  source?: string
  pubdate?: string
}): string {
  const authors = article.authors?.slice(0, 3).map((a: { name: string }) => a.name).join(', ') || 'Unknown'
  const etAl = article.authors && article.authors.length > 3 ? ' et al.' : ''
  return `${authors}${etAl}. ${article.title} ${article.source}. ${article.pubdate}.`
}

function extractSection(labelData: { data?: { sections?: Array<{ section_type?: string; text?: string }> } }, sectionType: string): string[] {
  const sections = labelData.data?.sections || []
  const section = sections.find((s: { section_type?: string; text?: string }) => 
    s.section_type?.toLowerCase().includes(sectionType)
  )
  
  if (section?.text) {
    // Split into bullet points if possible
    return section.text.split(/[•\n]+/).filter((s: string) => s.trim().length > 20).slice(0, 5)
  }
  
  return []
}

function isReactionSerious(reaction: string): boolean {
  const seriousTerms = [
    'death', 'fatal', 'hospitalisation', 'hospitalization', 
    'disability', 'congenital', 'life threatening',
    'cardiac', 'respiratory', 'anaphylactic', 'haemorrhage', 'hemorrhage',
    'stroke', 'seizure', 'failure'
  ]
  const lower = reaction.toLowerCase()
  return seriousTerms.some(term => lower.includes(term))
}

function generateEvidenceSummary(
  citations: ClinicalEvidence[],
  adverseEvents: Array<{reaction: string; count: number; serious: boolean}>,
  fdaWarnings: string[]
): string {
  const parts: string[] = []
  
  if (citations.length > 0) {
    parts.push(`Found ${citations.length} relevant studies in PubMed.`)
    const highEvidence = citations.filter(c => c.evidenceLevel === 'high')
    if (highEvidence.length > 0) {
      parts.push(`${highEvidence.length} with high-quality evidence (RCT/meta-analysis).`)
    }
  }
  
  if (adverseEvents.length > 0) {
    const totalReports = adverseEvents.reduce((sum, e) => sum + e.count, 0)
    const seriousCount = adverseEvents.filter(e => e.serious).length
    parts.push(`${totalReports.toLocaleString()} FDA adverse event reports found.`)
    if (seriousCount > 0) {
      parts.push(`${seriousCount} serious reactions reported.`)
    }
  }
  
  if (fdaWarnings.length > 0) {
    parts.push(`${fdaWarnings.length} FDA label warnings identified.`)
  }
  
  return parts.join(' ') || 'Limited published evidence available for this combination.'
}

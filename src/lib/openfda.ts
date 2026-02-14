/**
 * OpenFDA API Integration
 * Fetches drug labels, adverse events, and safety information
 * https://open.fda.gov/apis/
 */

const OPENFDA_BASE_URL = 'https://api.fda.gov'

export interface DrugLabel {
  id: string
  brandName: string
  genericName: string
  manufacturer: string
  route: string[]
  activeIngredients: string[]
  warnings: string[]
  adverseReactions: string[]
  drugInteractions: string[]
  contraindications: string[]
  dosageAndAdministration: string[]
  indications: string[]
  boxedWarning?: string
}

export interface AdverseEvent {
  receiveDate: string
  serious: boolean
  seriousnessHospitalization: boolean
  seriousnessDeath: boolean
  patientAge?: number
  patientSex?: string
  reactions: string[]
  drugs: {
    name: string
    indication?: string
    route?: string
    drugCharacterization: 'suspect' | 'concomitant' | 'interacting'
  }[]
  outcomes?: string[]
}

export interface DrugStats {
  totalReports: number
  seriousReports: number
  deathReports: number
  hospitalizationReports: number
  topReactions: { term: string; count: number }[]
  byYear: { year: string; count: number }[]
}

/**
 * Search for drug label information
 */
export async function getDrugLabel(drugName: string): Promise<DrugLabel | null> {
  try {
    const query = encodeURIComponent(`openfda.brand_name:"${drugName}" OR openfda.generic_name:"${drugName}"`)
    const url = `${OPENFDA_BASE_URL}/drug/label.json?search=${query}&limit=1`
    
    const response = await fetch(url)
    if (!response.ok) {
      if (response.status === 404) return null
      console.error('OpenFDA label API error:', response.status)
      return null
    }
    
    const data = await response.json()
    const result = data.results?.[0]
    
    if (!result) return null
    
    return {
      id: result.id || result.set_id,
      brandName: result.openfda?.brand_name?.[0] || drugName,
      genericName: result.openfda?.generic_name?.[0] || '',
      manufacturer: result.openfda?.manufacturer_name?.[0] || '',
      route: result.openfda?.route || [],
      activeIngredients: result.active_ingredient || [],
      warnings: result.warnings || [],
      adverseReactions: result.adverse_reactions || [],
      drugInteractions: result.drug_interactions || [],
      contraindications: result.contraindications || [],
      dosageAndAdministration: result.dosage_and_administration || [],
      indications: result.indications_and_usage || [],
      boxedWarning: result.boxed_warning?.[0],
    }
  } catch (error) {
    console.error('Error fetching drug label:', error)
    return null
  }
}

/**
 * Get adverse events for a drug
 */
export async function getAdverseEvents(
  drugName: string, 
  limit: number = 10
): Promise<AdverseEvent[]> {
  try {
    const query = encodeURIComponent(`patient.drug.openfda.brand_name:"${drugName}" OR patient.drug.openfda.generic_name:"${drugName}"`)
    const url = `${OPENFDA_BASE_URL}/drug/event.json?search=${query}&limit=${limit}`
    
    const response = await fetch(url)
    if (!response.ok) {
      if (response.status === 404) return []
      console.error('OpenFDA events API error:', response.status)
      return []
    }
    
    const data = await response.json()
    
    return (data.results || []).map((event: Record<string, unknown>) => ({
      receiveDate: event.receivedate as string || '',
      serious: (event.serious as number) === 1,
      seriousnessHospitalization: (event.seriousnesshospitalization as number) === 1,
      seriousnessDeath: (event.seriousnessdeath as number) === 1,
      patientAge: (event.patient as Record<string, unknown>)?.patientonsetage as number | undefined,
      patientSex: (event.patient as Record<string, unknown>)?.patientsex === '1' ? 'male' : 
                  (event.patient as Record<string, unknown>)?.patientsex === '2' ? 'female' : undefined,
      reactions: ((event.patient as Record<string, unknown>)?.reaction as Array<Record<string, string>> || [])
        .map(r => r.reactionmeddrapt),
      drugs: (((event.patient as Record<string, unknown>)?.drug as Array<Record<string, unknown>>) || []).map(d => ({
        name: (d.openfda as Record<string, string[]>)?.brand_name?.[0] || 
              (d.openfda as Record<string, string[]>)?.generic_name?.[0] || 
              d.medicinalproduct as string || 'Unknown',
        indication: d.drugindication as string,
        route: d.drugadministrationroute as string,
        drugCharacterization: d.drugcharacterization === '1' ? 'suspect' : 
                              d.drugcharacterization === '2' ? 'concomitant' : 'interacting',
      })),
      outcomes: (event.patient as Record<string, unknown>)?.patientoutcome 
        ? [getOutcomeText((event.patient as Record<string, unknown>).patientoutcome as string)] 
        : [],
    }))
  } catch (error) {
    console.error('Error fetching adverse events:', error)
    return []
  }
}

/**
 * Get statistics for a drug's adverse events
 */
export async function getDrugAdverseStats(drugName: string): Promise<DrugStats | null> {
  try {
    const query = encodeURIComponent(`patient.drug.openfda.brand_name:"${drugName}" OR patient.drug.openfda.generic_name:"${drugName}"`)
    
    // Get total count and top reactions
    const [countRes, reactionsRes, yearRes] = await Promise.all([
      fetch(`${OPENFDA_BASE_URL}/drug/event.json?search=${query}&count=serious`),
      fetch(`${OPENFDA_BASE_URL}/drug/event.json?search=${query}&count=patient.reaction.reactionmeddrapt.exact&limit=10`),
      fetch(`${OPENFDA_BASE_URL}/drug/event.json?search=${query}&count=receivedate`),
    ])
    
    const countData = countRes.ok ? await countRes.json() : null
    const reactionsData = reactionsRes.ok ? await reactionsRes.json() : null
    const yearData = yearRes.ok ? await yearRes.json() : null
    
    // Calculate totals
    let totalReports = 0
    let seriousReports = 0
    
    if (countData?.results) {
      for (const r of countData.results) {
        totalReports += r.count
        if (r.term === 1) seriousReports = r.count
      }
    }
    
    // Get top reactions
    const topReactions = (reactionsData?.results || []).slice(0, 10).map((r: { term: string; count: number }) => ({
      term: r.term,
      count: r.count,
    }))
    
    // Group by year
    const yearCounts: Record<string, number> = {}
    for (const r of (yearData?.results || [])) {
      const year = r.time?.substring(0, 4)
      if (year) {
        yearCounts[year] = (yearCounts[year] || 0) + r.count
      }
    }
    
    const byYear = Object.entries(yearCounts)
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => b.year.localeCompare(a.year))
      .slice(0, 10)
    
    return {
      totalReports,
      seriousReports,
      deathReports: 0, // Would need separate query
      hospitalizationReports: 0,
      topReactions,
      byYear,
    }
  } catch (error) {
    console.error('Error fetching drug stats:', error)
    return null
  }
}

/**
 * Search for drugs by various criteria
 */
export async function searchDrugs(query: string, limit: number = 20): Promise<{
  brandName: string
  genericName: string
  manufacturer: string
  route: string
}[]> {
  try {
    const searchQuery = encodeURIComponent(`openfda.brand_name:${query}* OR openfda.generic_name:${query}*`)
    const url = `${OPENFDA_BASE_URL}/drug/label.json?search=${searchQuery}&limit=${limit}`
    
    const response = await fetch(url)
    if (!response.ok) return []
    
    const data = await response.json()
    
    const seen = new Set<string>()
    const results: {
      brandName: string
      genericName: string
      manufacturer: string
      route: string
    }[] = []
    
    for (const result of data.results || []) {
      const brandName = result.openfda?.brand_name?.[0] || ''
      const genericName = result.openfda?.generic_name?.[0] || ''
      const key = `${brandName}-${genericName}`.toLowerCase()
      
      if (key && !seen.has(key)) {
        seen.add(key)
        results.push({
          brandName,
          genericName,
          manufacturer: result.openfda?.manufacturer_name?.[0] || '',
          route: result.openfda?.route?.[0] || '',
        })
      }
    }
    
    return results
  } catch (error) {
    console.error('Error searching drugs:', error)
    return []
  }
}

/**
 * Get drug-drug interaction information from labels
 */
export async function getDrugInteractionsFromLabel(drugName: string): Promise<{
  interactingDrug: string
  description: string
}[]> {
  const label = await getDrugLabel(drugName)
  if (!label || !label.drugInteractions.length) return []
  
  const interactions: { interactingDrug: string; description: string }[] = []
  
  // Parse interaction text to extract drug names (simplified)
  const interactionText = label.drugInteractions.join(' ')
  
  // Common drug names to look for
  const commonDrugs = [
    'warfarin', 'aspirin', 'ibuprofen', 'metformin', 'metoprolol', 
    'lisinopril', 'atorvastatin', 'omeprazole', 'sertraline', 'tramadol',
    'clopidogrel', 'digoxin', 'lithium', 'theophylline', 'cyclosporine',
    'tacrolimus', 'phenytoin', 'carbamazepine', 'rifampin', 'ketoconazole',
  ]
  
  for (const drug of commonDrugs) {
    if (interactionText.toLowerCase().includes(drug)) {
      // Extract sentence containing the drug
      const sentences = interactionText.split(/[.!?]+/)
      const relevantSentence = sentences.find(s => s.toLowerCase().includes(drug))
      
      if (relevantSentence) {
        interactions.push({
          interactingDrug: drug.charAt(0).toUpperCase() + drug.slice(1),
          description: relevantSentence.trim(),
        })
      }
    }
  }
  
  return interactions
}

/**
 * Check for a documented interaction between two drugs by searching
 * each drug's FDA label for mentions of the other in the drug_interactions section.
 */
async function getLabelInteractionText(drug1: string, drug2: string): Promise<string | null> {
  try {
    const url = `${OPENFDA_BASE_URL}/drug/label.json?search=openfda.generic_name:"${encodeURIComponent(drug1)}"+AND+drug_interactions:"${encodeURIComponent(drug2)}"&limit=1`
    const res = await fetch(url)
    if (!res.ok) return null

    const data = await res.json()
    const fullText: string | undefined = data.results?.[0]?.drug_interactions?.[0]
    if (!fullText) return null

    // Extract sentences mentioning drug2
    const sentences = fullText.split(/(?<=[.!?])\s+/)
    const relevant = sentences.filter(s =>
      s.toLowerCase().includes(drug2.toLowerCase())
    )

    if (relevant.length > 0) {
      return relevant.slice(0, 3).join(' ').trim()
    }

    return fullText.substring(0, 500).trim()
  } catch {
    return null
  }
}

/**
 * Get adverse event counts from FAERS for a drug pair
 */
async function getPairAdverseEvents(drug1: string, drug2: string): Promise<{
  totalReports: number
  topReactions: { term: string; count: number }[]
} | null> {
  try {
    const url = `${OPENFDA_BASE_URL}/drug/event.json?search=patient.drug.medicinalproduct:"${encodeURIComponent(drug1)}"+AND+patient.drug.medicinalproduct:"${encodeURIComponent(drug2)}"&count=patient.reaction.reactionmeddrapt.exact&limit=5`
    const res = await fetch(url)
    if (!res.ok) return null

    const data = await res.json()
    if (!data.results) return null

    const topReactions = data.results.map((r: { term: string; count: number }) => ({
      term: r.term,
      count: r.count,
    }))
    const totalReports = topReactions.reduce((sum: number, r: { count: number }) => sum + r.count, 0)

    return { totalReports, topReactions }
  } catch {
    return null
  }
}

/**
 * Infer severity from FDA label text
 */
function inferSeverity(text: string): 'critical' | 'major' | 'moderate' | 'minor' {
  const lower = text.toLowerCase()

  if (
    lower.includes('contraindicated') ||
    lower.includes('do not use') ||
    lower.includes('life-threatening') ||
    lower.includes('fatal') ||
    lower.includes('serotonin syndrome') ||
    lower.includes('should not be used')
  ) return 'critical'

  if (
    lower.includes('serious') ||
    lower.includes('hemorrhage') ||
    lower.includes('bleeding risk') ||
    lower.includes('avoid concomitant') ||
    lower.includes('not recommended') ||
    lower.includes('significant')
  ) return 'major'

  if (
    lower.includes('caution') ||
    lower.includes('monitor') ||
    lower.includes('may increase') ||
    lower.includes('may decrease') ||
    lower.includes('may enhance') ||
    lower.includes('may reduce') ||
    lower.includes('adjust')
  ) return 'moderate'

  return 'minor'
}

export interface FDAInteractionResult {
  drug1: string
  drug2: string
  severity: 'critical' | 'major' | 'moderate' | 'minor'
  description: string
  source: string
  adverseEventCount?: number
  topAdverseEvents?: { term: string; count: number }[]
}

/**
 * Check interactions between all pairs in a drug list using live OpenFDA APIs.
 * For each pair, queries FDA drug labels for documented interaction text
 * and FAERS for real-world adverse event reports.
 */
export async function checkInteractionsBetweenDrugs(drugNames: string[]): Promise<FDAInteractionResult[]> {
  const pairs: [string, string][] = []

  for (let i = 0; i < drugNames.length; i++) {
    for (let j = i + 1; j < drugNames.length; j++) {
      pairs.push([drugNames[i], drugNames[j]])
    }
  }

  // Query all pairs in parallel (both label directions + adverse events)
  const results = await Promise.allSettled(
    pairs.map(async ([d1, d2]): Promise<FDAInteractionResult | null> => {
      const [labelAB, labelBA, events] = await Promise.all([
        getLabelInteractionText(d1, d2),
        getLabelInteractionText(d2, d1),
        getPairAdverseEvents(d1, d2),
      ])

      const labelText = labelAB || labelBA
      if (!labelText && !events) return null

      if (labelText) {
        return {
          drug1: d1,
          drug2: d2,
          severity: inferSeverity(labelText),
          description: labelText,
          source: 'FDA Drug Label',
          adverseEventCount: events?.totalReports,
          topAdverseEvents: events?.topReactions,
        }
      }

      // Only report adverse-event-only interactions if there are many reports
      if (events && events.totalReports > 200) {
        return {
          drug1: d1,
          drug2: d2,
          severity: 'minor',
          description: `${events.totalReports.toLocaleString()} adverse event reports in FDA FAERS when used together. Top reported: ${events.topReactions.map(r => r.term.toLowerCase()).join(', ')}.`,
          source: 'FDA FAERS',
          adverseEventCount: events.totalReports,
          topAdverseEvents: events.topReactions,
        }
      }

      return null
    })
  )

  const interactions: FDAInteractionResult[] = []
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value) {
      interactions.push(r.value)
    }
  }

  const severityOrder = { critical: 0, major: 1, moderate: 2, minor: 3 }
  interactions.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

  return interactions
}

// Helper function
function getOutcomeText(code: string): string {
  const outcomes: Record<string, string> = {
    '1': 'Recovered/Resolved',
    '2': 'Recovering/Resolving',
    '3': 'Not Recovered/Not Resolved',
    '4': 'Recovered/Resolved with Sequelae',
    '5': 'Fatal',
    '6': 'Unknown',
  }
  return outcomes[code] || 'Unknown'
}

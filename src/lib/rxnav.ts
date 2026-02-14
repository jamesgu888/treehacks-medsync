/**
 * NIH RxNav API Integration
 * Uses the free RxNav API for real drug interaction data
 * https://rxnav.nlm.nih.gov/InteractionAPIs.html
 */

const RXNAV_BASE_URL = 'https://rxnav.nlm.nih.gov/REST'

export interface RxNavInteraction {
  rxcui1: string
  rxcui2: string
  drug1: string
  drug2: string
  severity: 'critical' | 'major' | 'moderate' | 'minor'
  description: string
  source: string
}

export interface RxCuiResult {
  rxcui: string
  name: string
  tty: string // term type
}

/**
 * Look up RxCUI (RxNorm Concept Unique Identifier) for a drug name
 */
export async function getRxCui(drugName: string): Promise<RxCuiResult | null> {
  try {
    // First try approximate match for flexibility
    const url = `${RXNAV_BASE_URL}/approximateTerm.json?term=${encodeURIComponent(drugName)}&maxEntries=1`
    const response = await fetch(url)
    
    if (!response.ok) {
      console.error(`RxNav API error for ${drugName}:`, response.status)
      return null
    }
    
    const data = await response.json()
    
    if (data.approximateGroup?.candidate?.[0]) {
      const candidate = data.approximateGroup.candidate[0]
      return {
        rxcui: candidate.rxcui,
        name: candidate.name || drugName,
        tty: candidate.tty || ''
      }
    }
    
    // Fallback to exact name match
    const exactUrl = `${RXNAV_BASE_URL}/rxcui.json?name=${encodeURIComponent(drugName)}`
    const exactResponse = await fetch(exactUrl)
    
    if (exactResponse.ok) {
      const exactData = await exactResponse.json()
      if (exactData.idGroup?.rxnormId?.[0]) {
        return {
          rxcui: exactData.idGroup.rxnormId[0],
          name: drugName,
          tty: ''
        }
      }
    }
    
    return null
  } catch (error) {
    console.error(`Error fetching RxCUI for ${drugName}:`, error)
    return null
  }
}

/**
 * Get drug interactions for a single RxCUI
 */
export async function getInteractionsByRxCui(rxcui: string): Promise<RxNavInteraction[]> {
  try {
    const url = `${RXNAV_BASE_URL}/interaction/interaction.json?rxcui=${rxcui}&sources=DrugBank`
    const response = await fetch(url)
    
    if (!response.ok) {
      console.error(`RxNav interaction API error:`, response.status)
      return []
    }
    
    const data = await response.json()
    
    const interactions: RxNavInteraction[] = []
    
    // Parse the interaction groups
    if (data.interactionTypeGroup) {
      for (const group of data.interactionTypeGroup) {
        for (const type of group.interactionType || []) {
          for (const pair of type.interactionPair || []) {
            const concept1 = pair.interactionConcept?.[0]?.minConceptItem
            const concept2 = pair.interactionConcept?.[1]?.minConceptItem
            
            if (concept1 && concept2) {
              interactions.push({
                rxcui1: concept1.rxcui,
                rxcui2: concept2.rxcui,
                drug1: concept1.name,
                drug2: concept2.name,
                severity: mapSeverity(pair.severity || type.interactionType),
                description: pair.description || 'Potential drug interaction',
                source: group.sourceName || 'RxNav'
              })
            }
          }
        }
      }
    }
    
    return interactions
  } catch (error) {
    console.error(`Error fetching interactions for RxCUI ${rxcui}:`, error)
    return []
  }
}

/**
 * Get interactions between a list of drugs using RxNav's list interaction API
 */
export async function getInteractionsBetweenDrugs(drugNames: string[]): Promise<RxNavInteraction[]> {
  // First, get RxCUIs for all drugs
  const rxcuiPromises = drugNames.map(name => getRxCui(name))
  const rxcuiResults = await Promise.all(rxcuiPromises)
  
  // Filter out drugs we couldn't find
  const validDrugs = rxcuiResults.filter((r): r is RxCuiResult => r !== null)
  
  if (validDrugs.length < 2) {
    return []
  }
  
  // Use the interaction list API
  const rxcuis = validDrugs.map(d => d.rxcui).join('+')
  const url = `${RXNAV_BASE_URL}/interaction/list.json?rxcuis=${rxcuis}`
  
  try {
    const response = await fetch(url)
    
    if (!response.ok) {
      console.error('RxNav list interaction API error:', response.status)
      return []
    }
    
    const data = await response.json()
    const interactions: RxNavInteraction[] = []
    
    // Parse full interaction groups
    if (data.fullInteractionTypeGroup) {
      for (const group of data.fullInteractionTypeGroup) {
        for (const type of group.fullInteractionType || []) {
          for (const pair of type.interactionPair || []) {
            const concept1 = pair.interactionConcept?.[0]?.minConceptItem
            const concept2 = pair.interactionConcept?.[1]?.minConceptItem
            
            if (concept1 && concept2) {
              // Check if both drugs are in our list
              const drug1InList = validDrugs.some(d => d.rxcui === concept1.rxcui)
              const drug2InList = validDrugs.some(d => d.rxcui === concept2.rxcui)
              
              if (drug1InList && drug2InList) {
                interactions.push({
                  rxcui1: concept1.rxcui,
                  rxcui2: concept2.rxcui,
                  drug1: concept1.name,
                  drug2: concept2.name,
                  severity: mapSeverity(pair.severity),
                  description: pair.description || 'Potential drug interaction',
                  source: group.sourceName || 'RxNav'
                })
              }
            }
          }
        }
      }
    }
    
    // Dedupe by drug pair
    const seen = new Set<string>()
    return interactions.filter(i => {
      const key = [i.drug1, i.drug2].sort().join('-')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  } catch (error) {
    console.error('Error fetching list interactions:', error)
    return []
  }
}

/**
 * Get detailed drug information including therapeutic class
 */
export async function getDrugInfo(rxcui: string): Promise<{
  name: string
  classes: string[]
  ingredients: string[]
} | null> {
  try {
    const [classResponse, ingredientResponse] = await Promise.all([
      fetch(`${RXNAV_BASE_URL}/rxclass/class/byRxcui.json?rxcui=${rxcui}`),
      fetch(`${RXNAV_BASE_URL}/rxcui/${rxcui}/related.json?tty=IN`)
    ])
    
    const classes: string[] = []
    const ingredients: string[] = []
    let name = ''
    
    if (classResponse.ok) {
      const classData = await classResponse.json()
      for (const group of classData.rxclassDrugInfoList?.rxclassDrugInfo || []) {
        if (group.rxclassMinConceptItem?.className) {
          classes.push(group.rxclassMinConceptItem.className)
        }
        if (group.minConceptItem?.name) {
          name = group.minConceptItem.name
        }
      }
    }
    
    if (ingredientResponse.ok) {
      const ingredientData = await ingredientResponse.json()
      for (const group of ingredientData.relatedGroup?.conceptGroup || []) {
        for (const concept of group.conceptProperties || []) {
          if (concept.name) {
            ingredients.push(concept.name)
          }
        }
      }
    }
    
    return { name, classes: [...new Set(classes)], ingredients: [...new Set(ingredients)] }
  } catch (error) {
    console.error(`Error fetching drug info for ${rxcui}:`, error)
    return null
  }
}

/**
 * Get spelling suggestions for a drug name
 */
export async function getSpellingSuggestions(term: string): Promise<string[]> {
  try {
    const url = `${RXNAV_BASE_URL}/spellingsuggestions.json?name=${encodeURIComponent(term)}`
    const response = await fetch(url)
    
    if (!response.ok) return []
    
    const data = await response.json()
    return data.suggestionGroup?.suggestionList?.suggestion || []
  } catch (error) {
    console.error('Error fetching spelling suggestions:', error)
    return []
  }
}

/**
 * Map RxNav severity descriptions to our severity levels
 */
function mapSeverity(severity?: string): 'critical' | 'major' | 'moderate' | 'minor' {
  if (!severity) return 'moderate'
  
  const lower = severity.toLowerCase()
  
  if (lower.includes('high') || lower.includes('contraindicated') || lower.includes('critical')) {
    return 'critical'
  }
  if (lower.includes('major') || lower.includes('serious') || lower.includes('severe')) {
    return 'major'
  }
  if (lower.includes('moderate') || lower.includes('significant')) {
    return 'moderate'
  }
  if (lower.includes('minor') || lower.includes('low') || lower.includes('minimal')) {
    return 'minor'
  }
  
  // Default to moderate for unknown severities
  return 'moderate'
}

/**
 * Get all RxNorm drug names for autocomplete
 */
export async function searchDrugNames(query: string): Promise<string[]> {
  try {
    const url = `${RXNAV_BASE_URL}/drugs.json?name=${encodeURIComponent(query)}`
    const response = await fetch(url)
    
    if (!response.ok) return []
    
    const data = await response.json()
    const names: string[] = []
    
    for (const group of data.drugGroup?.conceptGroup || []) {
      for (const concept of group.conceptProperties || []) {
        if (concept.name) {
          names.push(concept.name)
        }
      }
    }
    
    return [...new Set(names)].slice(0, 10)
  } catch (error) {
    console.error('Error searching drug names:', error)
    return []
  }
}

/**
 * Check NDC (National Drug Code) to RxCUI mapping
 */
export async function getRxCuiFromNDC(ndc: string): Promise<string | null> {
  try {
    const url = `${RXNAV_BASE_URL}/rxcui.json?idtype=NDC&id=${encodeURIComponent(ndc)}`
    const response = await fetch(url)
    
    if (!response.ok) return null
    
    const data = await response.json()
    return data.idGroup?.rxnormId?.[0] || null
  } catch (error) {
    console.error('Error fetching RxCUI from NDC:', error)
    return null
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { analyzeReconciliation } from '@/lib/claude'
import { getInteractionsBetweenDrugs, getRxCui, getDrugInfo } from '@/lib/rxnav'
import { getInteractionEvidence } from '@/lib/openevidence'
import { findLocalInteractions } from '@/lib/interactions-db'
import type { DischargePackage, DrugInteraction } from '@/types'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    const body = await request.json() as DischargePackage
    
    // Validate required fields
    if (!body.patient || !body.dischargeMedications) {
      return NextResponse.json(
        { error: 'Missing required fields: patient and dischargeMedications' },
        { status: 400 }
      )
    }
    
    // Get all unique medication names
    const allMedications = [
      ...new Set([
        ...body.dischargeMedications.map(m => m.name),
        ...body.previousMedications.map(m => m.name)
      ])
    ]
    
    // Fetch drug interactions (RxNav API with local fallback)
    let rxnavInteractions: DrugInteraction[] = []
    let interactionSource = 'RxNav'
    
    try {
      const rxInteractions = await getInteractionsBetweenDrugs(allMedications)
      
      // If RxNav returns nothing, use local database
      if (rxInteractions.length === 0) {
        const localInteractions = findLocalInteractions(allMedications)
        interactionSource = 'CuratedDB'
        
        // Local database has rich data, use it directly
        rxnavInteractions = localInteractions.map((local, idx) => ({
          id: `local-${idx}-${Date.now()}`,
          drug1: { id: `d1-${idx}`, name: local.drugs[0], dosage: '', frequency: '', route: 'oral' as const, startDate: '', status: 'active' as const, source: 'discharge' as const },
          drug2: { id: `d2-${idx}`, name: local.drugs[1], dosage: '', frequency: '', route: 'oral' as const, startDate: '', status: 'active' as const, source: 'discharge' as const },
          severity: local.severity,
          description: local.description,
          mechanism: local.mechanism,
          clinicalEffects: local.clinicalEffects,
          management: local.management,
          evidenceLevel: local.evidence,
          source: 'Clinical Database',
          citations: [],
          evidenceSummary: undefined
        }))
        
      } else {
        // RxNav returned data, enrich with evidence
        const interactionsWithEvidence = await Promise.all(
          rxInteractions.map(async (interaction, idx) => {
            let evidence = undefined
            
            // Only fetch evidence for serious interactions (to save API calls)
            if (interaction.severity === 'critical' || interaction.severity === 'major') {
              try {
                evidence = await getInteractionEvidence(interaction.drug1, interaction.drug2)
              } catch {
                // Evidence fetch is optional - continue without it
              }
            }
            
            return {
              id: `rxnav-${idx}-${Date.now()}`,
              drug1: { id: `d1-${idx}`, name: interaction.drug1, dosage: '', frequency: '', route: 'oral' as const, startDate: '', status: 'active' as const, source: 'discharge' as const },
              drug2: { id: `d2-${idx}`, name: interaction.drug2, dosage: '', frequency: '', route: 'oral' as const, startDate: '', status: 'active' as const, source: 'discharge' as const },
              severity: interaction.severity,
              description: interaction.description,
              mechanism: interaction.description,
              clinicalEffects: evidence?.adverseEvents?.slice(0, 5).map(e => e.reaction) || ['Potential adverse interaction'],
              management: generateManagement(interaction.severity, interaction.drug1, interaction.drug2),
              evidenceLevel: 'established' as const,
              source: interaction.source,
              citations: evidence?.citations || [],
              evidenceSummary: evidence?.evidenceSummary
            }
          })
        )
        
        rxnavInteractions = interactionsWithEvidence
      }
    } catch (rxError) {
      console.error('[MedSync] RxNav API error:', rxError)
      // Continue with AI-only analysis if RxNav fails
    }
    
    // Enrich medications with RxCUI data
    const enrichedDischargeMeds = await Promise.all(
      body.dischargeMedications.map(async (med) => {
        try {
          const rxcuiData = await getRxCui(med.name)
          if (rxcuiData) {
            const drugInfo = await getDrugInfo(rxcuiData.rxcui)
            return {
              ...med,
              rxcui: rxcuiData.rxcui,
              genericName: drugInfo?.name || med.name,
              therapeuticClasses: drugInfo?.classes || []
            }
          }
        } catch (e) {
          // Silently continue if enrichment fails
        }
        return med
      })
    )
    
    // Analyze with Claude AI
    let aiResult
    try {
      // Pass RxNav interactions to Claude for enhanced analysis
      const enhancedPackage = {
        ...body,
        dischargeMedications: enrichedDischargeMeds,
        knownInteractions: rxnavInteractions.map(i => ({
          drug1: i.drug1.name,
          drug2: i.drug2.name,
          severity: i.severity,
          description: i.description
        }))
      }
      
      aiResult = await analyzeReconciliation(enhancedPackage)
    } catch {
      // AI analysis failed - provide fallback based on RxNav data
      
      // Provide fallback analysis based on RxNav interactions
      const hasCritical = rxnavInteractions.some(i => i.severity === 'critical')
      const hasMajor = rxnavInteractions.some(i => i.severity === 'major')
      
      aiResult = {
        analysis: {
          summary: 'Analysis based on NIH RxNav drug interaction database. AI-enhanced analysis unavailable.',
          riskLevel: hasCritical ? 'critical' : hasMajor ? 'high' : rxnavInteractions.length > 0 ? 'medium' : 'low',
          riskScore: hasCritical ? 85 : hasMajor ? 70 : rxnavInteractions.length * 15 + 20,
          keyFindings: rxnavInteractions.map(i => `${i.drug1.name} + ${i.drug2.name}: ${i.severity} interaction detected`),
          recommendations: [
            ...rxnavInteractions.map(i => i.management),
            'Recommend pharmacist review of complete medication list'
          ],
          reasoning: 'Analysis performed using NIH RxNav drug interaction database. Clinical pharmacist review recommended for comprehensive assessment.',
          confidence: 0.7
        },
        interactions: rxnavInteractions,
        discrepancies: detectDiscrepancies(body.dischargeMedications, body.previousMedications),
        duplicates: detectDuplicates(body.dischargeMedications)
      }
    }
    
    // Merge RxNav and AI interactions (deduplicate)
    const allInteractions = mergeInteractions(rxnavInteractions, aiResult.interactions)
    
    // Calculate final risk score considering all sources
    const finalRiskScore = calculateFinalRiskScore(allInteractions, aiResult.analysis.riskScore)
    
    const processingTime = Date.now() - startTime
    
    return NextResponse.json({
      success: true,
      reconciliation: {
        id: `rec-${Date.now()}`,
        patientId: body.patient.id,
        timestamp: new Date().toISOString(),
        status: 'pending',
        dischargeMedications: enrichedDischargeMeds,
        previousMedications: body.previousMedications,
        reconciledMedications: enrichedDischargeMeds,
        interactions: allInteractions,
        duplicates: aiResult.duplicates,
        discrepancies: aiResult.discrepancies,
        aiAnalysis: {
          ...aiResult.analysis,
          riskScore: finalRiskScore
        },
        metadata: {
          processingTimeMs: processingTime,
          sources: ['RxNav', 'Claude AI', 'PubMed'],
          rxnavInteractionCount: rxnavInteractions.length,
          aiInteractionCount: aiResult.interactions.length
        }
      }
    })
  } catch (error) {
    console.error('[MedSync] Reconciliation error:', error)
    return NextResponse.json(
      { error: 'Failed to process reconciliation', details: String(error) },
      { status: 500 }
    )
  }
}

// Helper functions

function generateManagement(severity: string, drug1: string, drug2: string): string {
  switch (severity) {
    case 'critical':
      return `AVOID combination of ${drug1} and ${drug2}. Contact prescriber immediately to discuss alternative therapy.`
    case 'major':
      return `Use combination with caution. Consider alternative therapy or dose adjustment. Monitor closely for adverse effects.`
    case 'moderate':
      return `Monitor patient for potential interaction effects. Adjust timing or dosage if needed.`
    default:
      return `Be aware of potential interaction. Generally manageable with monitoring.`
  }
}

function detectDiscrepancies(
  dischargeMeds: DischargePackage['dischargeMedications'],
  previousMeds: DischargePackage['previousMedications']
) {
  const discrepancies: Array<{
    id: string
    medication: { id: string; name: string }
    type: 'dose-change' | 'frequency-change' | 'missing' | 'new' | 'stopped'
    previousValue?: string
    currentValue?: string
    recommendation: string
    requiresAttention: boolean
  }> = []
  
  // Check for dose/frequency changes and missing meds
  for (const prev of previousMeds) {
    const dischargeMed = dischargeMeds.find(d => 
      d.name.toLowerCase() === prev.name.toLowerCase()
    )
    
    if (!dischargeMed) {
      // Medication was stopped
      discrepancies.push({
        id: `disc-stopped-${prev.id}`,
        medication: { id: prev.id, name: prev.name },
        type: 'stopped',
        previousValue: `${prev.dosage} ${prev.frequency}`,
        recommendation: 'Verify intentional discontinuation with prescriber',
        requiresAttention: true
      })
    } else {
      // Check for dose changes
      if (prev.dosage !== dischargeMed.dosage) {
        discrepancies.push({
          id: `disc-dose-${prev.id}`,
          medication: { id: prev.id, name: prev.name },
          type: 'dose-change',
          previousValue: prev.dosage,
          currentValue: dischargeMed.dosage,
          recommendation: 'Confirm dose change is intentional',
          requiresAttention: true
        })
      }
      
      // Check for frequency changes
      if (prev.frequency !== dischargeMed.frequency) {
        discrepancies.push({
          id: `disc-freq-${prev.id}`,
          medication: { id: prev.id, name: prev.name },
          type: 'frequency-change',
          previousValue: prev.frequency,
          currentValue: dischargeMed.frequency,
          recommendation: 'Confirm frequency change is intentional',
          requiresAttention: false
        })
      }
    }
  }
  
  // Check for new medications
  for (const discharge of dischargeMeds) {
    const existed = previousMeds.some(p => 
      p.name.toLowerCase() === discharge.name.toLowerCase()
    )
    
    if (!existed) {
      discrepancies.push({
        id: `disc-new-${discharge.id}`,
        medication: { id: discharge.id, name: discharge.name },
        type: 'new',
        currentValue: `${discharge.dosage} ${discharge.frequency}`,
        recommendation: 'Educate patient on new medication',
        requiresAttention: false
      })
    }
  }
  
  return discrepancies
}

function detectDuplicates(
  medications: DischargePackage['dischargeMedications']
) {
  // Group medications by therapeutic class (basic implementation)
  const therapeuticGroups: Record<string, string[]> = {
    'anticoagulants': ['warfarin', 'heparin', 'enoxaparin', 'rivaroxaban', 'apixaban', 'dabigatran'],
    'antiplatelets': ['aspirin', 'clopidogrel', 'prasugrel', 'ticagrelor'],
    'ace-inhibitors': ['lisinopril', 'enalapril', 'ramipril', 'benazepril', 'captopril'],
    'arbs': ['losartan', 'valsartan', 'irbesartan', 'olmesartan', 'candesartan'],
    'beta-blockers': ['metoprolol', 'atenolol', 'carvedilol', 'propranolol', 'bisoprolol'],
    'statins': ['atorvastatin', 'simvastatin', 'rosuvastatin', 'pravastatin', 'lovastatin'],
    'ppis': ['omeprazole', 'pantoprazole', 'esomeprazole', 'lansoprazole', 'rabeprazole'],
    'ssris': ['sertraline', 'fluoxetine', 'paroxetine', 'citalopram', 'escitalopram'],
    'diuretics': ['furosemide', 'hydrochlorothiazide', 'chlorthalidone', 'spironolactone', 'bumetanide']
  }
  
  const duplicates: Array<{
    id: string
    medications: Array<{ id: string; name: string }>
    type: 'exact' | 'therapeutic' | 'brand-generic'
    recommendation: string
  }> = []
  
  const medNames = medications.map(m => m.name.toLowerCase())
  
  // Check for therapeutic class duplicates
  for (const [className, drugs] of Object.entries(therapeuticGroups)) {
    const matches = medNames.filter(m => drugs.some(d => m.includes(d)))
    
    if (matches.length > 1) {
      duplicates.push({
        id: `dup-${className}-${Date.now()}`,
        medications: matches.map((name, idx) => ({ 
          id: `dup-med-${idx}`, 
          name: medications.find(m => m.name.toLowerCase() === name)?.name || name 
        })),
        type: 'therapeutic',
        recommendation: `Multiple ${className.replace('-', ' ')} detected. Review for therapeutic duplication.`
      })
    }
  }
  
  return duplicates
}

function mergeInteractions(
  rxnavInteractions: DrugInteraction[],
  aiInteractions: DrugInteraction[]
): DrugInteraction[] {
  const seen = new Set<string>()
  const merged: DrugInteraction[] = []
  
  // Add RxNav interactions first (they have real evidence)
  for (const interaction of rxnavInteractions) {
    const key = [interaction.drug1.name, interaction.drug2.name].sort().join('-').toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      merged.push(interaction)
    }
  }
  
  // Add AI interactions that weren't found in RxNav
  for (const interaction of aiInteractions) {
    const key = [interaction.drug1.name, interaction.drug2.name].sort().join('-').toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      merged.push({
        ...interaction,
        evidenceLevel: 'theoretical' as const // AI-identified, not confirmed by RxNav
      })
    }
  }
  
  // Sort by severity
  const severityOrder = { critical: 0, major: 1, moderate: 2, minor: 3 }
  merged.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
  
  return merged
}

function calculateFinalRiskScore(
  interactions: DrugInteraction[],
  aiScore: number
): number {
  // Weight interactions by severity
  let interactionScore = 0
  for (const i of interactions) {
    switch (i.severity) {
      case 'critical': interactionScore += 30; break
      case 'major': interactionScore += 20; break
      case 'moderate': interactionScore += 10; break
      case 'minor': interactionScore += 5; break
    }
  }
  
  // Combine AI score and interaction-based score
  const combinedScore = Math.round((aiScore * 0.6) + (interactionScore * 0.4))
  
  // Clamp to 0-100
  return Math.min(100, Math.max(0, combinedScore))
}

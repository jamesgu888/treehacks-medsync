import { NextRequest, NextResponse } from 'next/server'
import { checkContraindications, DRUGS, CONDITIONS } from '@/lib/knowledge-graph'
import { findLocalInteractions } from '@/lib/interactions-db'

/**
 * POST /api/graph/contraindications
 * Check medications against patient conditions for contraindications
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { medications, conditions, allergies = [], labResults = [] } = body as {
      medications: string[]
      conditions: string[]
      allergies?: string[]
      labResults?: Array<{
        name: string
        value: number
        unit: string
        referenceRange?: { low: number; high: number }
      }>
    }
    
    if (!medications || !Array.isArray(medications)) {
      return NextResponse.json({
        success: false,
        error: 'Medications array is required'
      }, { status: 400 })
    }
    
    const findings: Array<{
      type: 'contraindication' | 'caution' | 'monitoring' | 'allergy'
      severity: 'critical' | 'major' | 'moderate' | 'minor'
      drug: string
      reason: string
      condition?: string
      recommendation: string
    }> = []
    
    // Check basic contraindications
    const basicContraindications = checkContraindications(medications, conditions || [])
    for (const ci of basicContraindications) {
      findings.push({
        type: 'contraindication',
        severity: 'major',
        drug: ci.drug,
        condition: ci.condition,
        reason: ci.reason,
        recommendation: `Consider alternative to ${ci.drug} or closely monitor patient.`
      })
    }
    
    // Check for drug-drug interactions
    const interactions = findLocalInteractions(medications)
    for (const int of interactions) {
      findings.push({
        type: 'caution',
        severity: int.severity,
        drug: `${int.drugs[0]} + ${int.drugs[1]}`,
        reason: int.description,
        recommendation: int.management
      })
    }
    
    // Check allergies
    const normalizedAllergies = allergies.map(a => a.toLowerCase())
    for (const med of medications) {
      const normalizedMed = med.toLowerCase()
      
      // Check penicillin class
      if (normalizedAllergies.some(a => a.includes('penicillin'))) {
        const penicillins = ['amoxicillin', 'ampicillin', 'penicillin', 'piperacillin']
        if (penicillins.some(p => normalizedMed.includes(p))) {
          findings.push({
            type: 'allergy',
            severity: 'critical',
            drug: med,
            reason: 'Patient has documented penicillin allergy. This medication belongs to the penicillin class.',
            recommendation: 'DO NOT administer. Use alternative antibiotic class.'
          })
        }
        
        // Cephalosporin cross-reactivity
        const cephalosporins = ['cephalexin', 'ceftriaxone', 'cefazolin', 'cefepime']
        if (cephalosporins.some(c => normalizedMed.includes(c))) {
          findings.push({
            type: 'caution',
            severity: 'major',
            drug: med,
            reason: 'Patient has penicillin allergy. ~1-2% cross-reactivity risk with cephalosporins.',
            recommendation: 'Consider alternative if penicillin allergy was anaphylactic. Monitor closely if administered.'
          })
        }
      }
      
      // Check sulfa allergy
      if (normalizedAllergies.some(a => a.includes('sulfa') || a.includes('sulfon'))) {
        const sulfaDrugs = ['sulfamethoxazole', 'bactrim', 'septra', 'sulfasalazine']
        if (sulfaDrugs.some(s => normalizedMed.includes(s))) {
          findings.push({
            type: 'allergy',
            severity: 'critical',
            drug: med,
            reason: 'Patient has documented sulfa allergy.',
            recommendation: 'DO NOT administer. Use alternative medication.'
          })
        }
      }
    }
    
    // Check renal function considerations
    const creatinine = labResults.find(l => l.name.toLowerCase().includes('creatinine'))
    const egfr = labResults.find(l => l.name.toLowerCase().includes('egfr') || l.name.toLowerCase().includes('gfr'))
    
    if (egfr && egfr.value < 30) {
      // Severe renal impairment
      const renalCaution = ['metformin', 'lithium', 'gabapentin', 'pregabalin', 'enoxaparin', 'dabigatran']
      for (const med of medications) {
        if (renalCaution.some(r => med.toLowerCase().includes(r))) {
          findings.push({
            type: 'monitoring',
            severity: med.toLowerCase().includes('metformin') ? 'critical' : 'major',
            drug: med,
            condition: `eGFR ${egfr.value} mL/min`,
            reason: `Severe renal impairment (eGFR ${egfr.value}). ${med} requires dose adjustment or may be contraindicated.`,
            recommendation: med.toLowerCase().includes('metformin') 
              ? 'Metformin contraindicated with eGFR < 30. Consider discontinuation.'
              : `Adjust ${med} dose based on renal function. Consult pharmacy.`
          })
        }
      }
    } else if (egfr && egfr.value < 60) {
      // Moderate renal impairment
      const renalAdjust = ['metformin', 'gabapentin', 'pregabalin']
      for (const med of medications) {
        if (renalAdjust.some(r => med.toLowerCase().includes(r))) {
          findings.push({
            type: 'monitoring',
            severity: 'moderate',
            drug: med,
            condition: `eGFR ${egfr.value} mL/min`,
            reason: `Moderate renal impairment. ${med} may require dose adjustment.`,
            recommendation: `Consider dose reduction of ${med}. Monitor renal function.`
          })
        }
      }
    }
    
    // Check potassium with certain drugs
    const potassium = labResults.find(l => l.name.toLowerCase().includes('potassium'))
    if (potassium) {
      const hyperkalemiaRisk = ['lisinopril', 'enalapril', 'losartan', 'valsartan', 'spironolactone', 'eplerenone']
      const patientHyperkalemiaRisk = medications.filter(m => 
        hyperkalemiaRisk.some(h => m.toLowerCase().includes(h))
      )
      
      if (patientHyperkalemiaRisk.length >= 2) {
        findings.push({
          type: 'monitoring',
          severity: 'major',
          drug: patientHyperkalemiaRisk.join(' + '),
          condition: `K+ ${potassium.value} mEq/L`,
          reason: `Multiple drugs that can increase potassium (${patientHyperkalemiaRisk.join(', ')}). Combined hyperkalemia risk.`,
          recommendation: 'Monitor potassium closely (within 1 week). Consider dietary potassium restriction.'
        })
      }
      
      if (potassium.value > 5.0 && patientHyperkalemiaRisk.length > 0) {
        findings.push({
          type: 'caution',
          severity: potassium.value > 5.5 ? 'critical' : 'major',
          drug: patientHyperkalemiaRisk[0],
          condition: `K+ ${potassium.value} mEq/L (elevated)`,
          reason: `Elevated potassium with medications that can worsen hyperkalemia.`,
          recommendation: 'Check potassium urgently. May need to hold potassium-sparing medications.'
        })
      }
    }
    
    // Check INR with warfarin
    const inr = labResults.find(l => l.name.toLowerCase() === 'inr')
    if (inr && medications.some(m => m.toLowerCase().includes('warfarin'))) {
      if (inr.value > 4.0) {
        findings.push({
          type: 'caution',
          severity: 'critical',
          drug: 'Warfarin',
          condition: `INR ${inr.value}`,
          reason: 'INR supratherapeutic. High bleeding risk.',
          recommendation: 'Hold warfarin. Consider vitamin K if INR > 10 or bleeding. Recheck INR in 24-48h.'
        })
      } else if (inr.value < 2.0) {
        findings.push({
          type: 'monitoring',
          severity: 'moderate',
          drug: 'Warfarin',
          condition: `INR ${inr.value}`,
          reason: 'INR subtherapeutic. Inadequate anticoagulation.',
          recommendation: 'May need warfarin dose increase. Check for compliance and drug interactions.'
        })
      }
    }
    
    // Sort by severity
    const severityOrder = { critical: 0, major: 1, moderate: 2, minor: 3 }
    findings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
    
    // Calculate overall risk
    const hasCritical = findings.some(f => f.severity === 'critical')
    const hasMajor = findings.some(f => f.severity === 'major')
    const hasModerate = findings.some(f => f.severity === 'moderate')
    
    const overallRisk = hasCritical ? 'critical' : hasMajor ? 'high' : hasModerate ? 'medium' : 'low'
    
    return NextResponse.json({
      success: true,
      overallRisk,
      findingCount: findings.length,
      criticalCount: findings.filter(f => f.severity === 'critical').length,
      majorCount: findings.filter(f => f.severity === 'major').length,
      findings,
      summary: findings.length === 0 
        ? 'No significant contraindications or cautions identified.'
        : `Found ${findings.length} potential issues: ${findings.filter(f => f.severity === 'critical').length} critical, ${findings.filter(f => f.severity === 'major').length} major.`
    })
  } catch (error) {
    console.error('[Contraindications] Error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to check contraindications'
    }, { status: 500 })
  }
}

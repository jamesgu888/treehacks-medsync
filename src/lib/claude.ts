import Anthropic from '@anthropic-ai/sdk'
import type { DischargePackage, AIAnalysis, DrugInteraction, MedicationDiscrepancy, MedicationDuplicate } from '@/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

const SYSTEM_PROMPT = `You are MedSync AI, a clinical decision support system specialized in post-discharge medication reconciliation. Your role is to:

1. Analyze discharge medications against previous medication lists
2. Identify potential drug-drug interactions
3. Flag duplicate therapies (same drug, brand vs generic, therapeutic duplicates)
4. Detect discrepancies (dose changes, frequency changes, missing medications, new additions)
5. Consider patient conditions, allergies, and lab results for contraindications
6. Provide evidence-based recommendations

You must:
- Always cite your reasoning
- Flag high-risk interactions prominently
- Consider polypharmacy risks for patients on 5+ medications
- Note any medications that require renal/hepatic dose adjustments based on labs
- Be conservative - when uncertain, recommend pharmacist review

Output your analysis in structured JSON format.`

export async function analyzeReconciliation(
  dischargePackage: DischargePackage
): Promise<{
  analysis: AIAnalysis
  interactions: DrugInteraction[]
  discrepancies: MedicationDiscrepancy[]
  duplicates: MedicationDuplicate[]
}> {
  const prompt = `Analyze this post-discharge medication reconciliation case:

PATIENT:
- Name: ${dischargePackage.patient.name}
- Age: ${calculateAge(dischargePackage.patient.dateOfBirth)} years
- Gender: ${dischargePackage.patient.gender}
- Allergies: ${dischargePackage.patient.allergies.map(a => `${a.substance} (${a.severity})`).join(', ') || 'None documented'}
- Active Conditions: ${dischargePackage.patient.conditions.filter(c => c.clinicalStatus === 'active').map(c => c.display).join(', ') || 'None documented'}

DISCHARGE FROM: ${dischargePackage.dischargingHospital}
DISCHARGE DATE: ${dischargePackage.dischargeDate}
DIAGNOSES: ${dischargePackage.diagnoses.join(', ')}

DISCHARGE MEDICATIONS:
${dischargePackage.dischargeMedications.map(m => `- ${m.name} ${m.dosage} ${m.frequency} (${m.route})`).join('\n')}

PREVIOUS MEDICATIONS (PRE-ADMISSION):
${dischargePackage.previousMedications.map(m => `- ${m.name} ${m.dosage} ${m.frequency} (${m.route})`).join('\n')}

RELEVANT LAB RESULTS:
${dischargePackage.labResults.map(l => `- ${l.name}: ${l.value} ${l.unit} (${l.status})`).join('\n')}

DISCHARGE SUMMARY EXCERPT:
${dischargePackage.dischargeSummary}

Please analyze and provide:
1. Overall risk assessment (low/medium/high/critical) with numeric score 0-100
2. Key findings (bullet points)
3. Drug-drug interactions found (with severity and clinical significance)
4. Duplicate therapies detected
5. Discrepancies between discharge and previous medications
6. Specific recommendations for the receiving provider
7. Your clinical reasoning

Respond in this JSON format:
{
  "analysis": {
    "summary": "Brief clinical summary",
    "riskLevel": "low|medium|high|critical",
    "riskScore": 0-100,
    "keyFindings": ["finding1", "finding2"],
    "recommendations": ["rec1", "rec2"],
    "reasoning": "Detailed clinical reasoning",
    "confidence": 0-1
  },
  "interactions": [
    {
      "id": "unique-id",
      "drug1Name": "Drug 1",
      "drug2Name": "Drug 2",
      "severity": "critical|major|moderate|minor",
      "description": "Description of interaction",
      "mechanism": "Pharmacological mechanism",
      "clinicalEffects": ["effect1", "effect2"],
      "management": "How to manage",
      "evidenceLevel": "established|theoretical|case-report"
    }
  ],
  "discrepancies": [
    {
      "id": "unique-id",
      "medicationName": "Drug name",
      "type": "dose-change|frequency-change|missing|new|stopped",
      "previousValue": "if applicable",
      "currentValue": "if applicable",
      "recommendation": "What to do",
      "requiresAttention": true|false
    }
  ],
  "duplicates": [
    {
      "id": "unique-id",
      "medications": ["drug1", "drug2"],
      "type": "exact|therapeutic|brand-generic",
      "recommendation": "What to do"
    }
  ]
}`

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })

  const responseText = message.content[0].type === 'text' ? message.content[0].text : ''
  
  // Extract JSON from response
  const jsonMatch = responseText.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Failed to parse AI response')
  }
  
  const parsed = JSON.parse(jsonMatch[0])
  
  // Transform to our types
  const interactions: DrugInteraction[] = parsed.interactions.map((i: {
    id: string
    drug1Name: string
    drug2Name: string
    severity: 'critical' | 'major' | 'moderate' | 'minor'
    description: string
    mechanism?: string
    clinicalEffects: string[]
    management: string
    evidenceLevel: 'established' | 'theoretical' | 'case-report'
  }) => ({
    id: i.id,
    drug1: { id: i.id + '-1', name: i.drug1Name } as any,
    drug2: { id: i.id + '-2', name: i.drug2Name } as any,
    severity: i.severity,
    description: i.description,
    mechanism: i.mechanism,
    clinicalEffects: i.clinicalEffects,
    management: i.management,
    evidenceLevel: i.evidenceLevel,
  }))
  
  const discrepancies: MedicationDiscrepancy[] = parsed.discrepancies.map((d: {
    id: string
    medicationName: string
    type: 'dose-change' | 'frequency-change' | 'missing' | 'new' | 'stopped'
    previousValue?: string
    currentValue?: string
    recommendation: string
    requiresAttention: boolean
  }) => ({
    id: d.id,
    medication: { id: d.id, name: d.medicationName } as any,
    type: d.type,
    previousValue: d.previousValue,
    currentValue: d.currentValue,
    recommendation: d.recommendation,
    requiresAttention: d.requiresAttention,
  }))
  
  const duplicates: MedicationDuplicate[] = parsed.duplicates.map((dup: {
    id: string
    medications: string[]
    type: 'exact' | 'therapeutic' | 'brand-generic'
    recommendation: string
  }) => ({
    id: dup.id,
    medications: dup.medications.map((name: string) => ({ id: dup.id, name } as any)),
    type: dup.type,
    recommendation: dup.recommendation,
  }))
  
  return {
    analysis: parsed.analysis,
    interactions,
    discrepancies,
    duplicates,
  }
}

function calculateAge(dateOfBirth: string): number {
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

export async function explainInteraction(
  drug1: string,
  drug2: string,
  patientContext?: string
): Promise<string> {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: 'You are a clinical pharmacology expert. Explain drug interactions in clear, clinical language suitable for healthcare providers.',
    messages: [{
      role: 'user',
      content: `Explain the interaction between ${drug1} and ${drug2}.${patientContext ? ` Patient context: ${patientContext}` : ''} Include mechanism, clinical significance, and management recommendations.`
    }],
  })
  
  return message.content[0].type === 'text' ? message.content[0].text : ''
}

export async function generatePatientHandoff(
  reconciliationResult: any
): Promise<string> {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: 'You are creating a concise but comprehensive medication reconciliation handoff for a receiving provider. Be clear, actionable, and highlight safety concerns.',
    messages: [{
      role: 'user',
      content: `Generate a provider handoff summary for this reconciliation:\n${JSON.stringify(reconciliationResult, null, 2)}`
    }],
  })
  
  return message.content[0].type === 'text' ? message.content[0].text : ''
}

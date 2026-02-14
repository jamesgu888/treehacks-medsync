'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { X, Search, Loader2, RefreshCw, ChevronDown, AlertTriangle, FileText, FlaskConical, Network, Plus, BookOpen, ExternalLink, Layers, Box } from 'lucide-react'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { KnowledgeGraph } from '@/components/KnowledgeGraph'
import { KnowledgeGraph3D } from '@/components/KnowledgeGraph3D'
import { DrugDetailModal } from '@/components/DrugDetailModal'
import { downloadReconciliationPDF } from '@/lib/pdf-report'
import { SeverityPills, type SeverityLevel } from '@/components/InteractionFilter'
import { AnalyzingOverlay } from '@/components/AnalyzingOverlay'
import { FHIRUpload } from '@/components/FHIRUpload'
import type { FHIRImportResult } from '@/lib/fhir-bundle-parser'

// --- Types for API responses ---

interface Citation {
  id: string
  title: string
  source: string
  url: string
  publicationDate?: string
  evidenceLevel: string
  citation?: string
}

interface InteractionResult {
  drug1: string
  drug2: string
  severity: 'critical' | 'major' | 'moderate' | 'minor'
  description: string
  source?: string
  adverseEventCount?: number
  topAdverseEvents?: { term: string; count: number }[]
  evidence?: {
    citations: Citation[]
    summary: string
  }
}

interface InteractionsResponse {
  success: boolean
  interactionCount: number
  riskLevel: string
  riskScore: number
  interactions: InteractionResult[]
  error?: string
}

// --- Data ---

const defaultPatient = {
  name: 'Robert Johnson',
  age: 73,
  gender: 'Male',
  mrn: '78432'
}

interface MedEntry {
  name: string
  dose: string
  freq: string
  route: string
  prescriber: string
  isNew: boolean
}

const defaultMedications: MedEntry[] = [
  { name: 'Warfarin', dose: '5mg', freq: 'once daily', route: 'Oral', prescriber: 'Dr. Chen', isNew: true },
  { name: 'Metoprolol', dose: '50mg', freq: 'twice daily', route: 'Oral', prescriber: 'Dr. Chen', isNew: false },
  { name: 'Furosemide', dose: '40mg', freq: 'once daily', route: 'Oral', prescriber: 'Dr. Chen', isNew: true },
  { name: 'Lisinopril', dose: '10mg', freq: 'once daily', route: 'Oral', prescriber: 'Dr. Chen', isNew: false },
  { name: 'Metformin', dose: '500mg', freq: 'twice daily', route: 'Oral', prescriber: 'Dr. Chen', isNew: false },
  { name: 'Aspirin', dose: '81mg', freq: 'once daily', route: 'Oral', prescriber: 'Dr. Chen', isNew: true },
  { name: 'Sertraline', dose: '50mg', freq: 'once daily', route: 'Oral', prescriber: 'Dr. Chen', isNew: false },
  { name: 'Tramadol', dose: '50mg', freq: 'as needed', route: 'Oral', prescriber: 'Dr. Chen', isNew: false },
]

const defaultLabs = [
  { name: 'Creatinine', value: 1.8, unit: 'mg/dL', status: 'high', ref: '0.7-1.3' },
  { name: 'eGFR', value: 38, unit: 'mL/min', status: 'low', ref: '>60' },
  { name: 'Potassium', value: 4.8, unit: 'mEq/L', status: 'normal', ref: '3.5-5.0' },
  { name: 'INR', value: 1.2, unit: '', status: 'low', ref: '2.0-3.0' },
]

const severityColors: Record<string, string> = {
  critical: 'border-l-red-500 bg-red-50/50',
  major: 'border-l-orange-400 bg-orange-50/40',
  moderate: 'border-l-amber-400 bg-amber-50/30',
  minor: 'border-l-blue-300 bg-blue-50/30',
}

const severityTextColors: Record<string, string> = {
  critical: 'text-red-600 font-semibold',
  major: 'text-orange-600 font-medium',
  moderate: 'text-amber-600',
  minor: 'text-blue-500',
}

// --- Reusable UI ---

function Card({ title, icon, count, action, children, className = '' }: {
  title: string
  icon?: React.ReactNode
  count?: number
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`border border-gray-200 rounded-lg bg-white ${className}`}>
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon && <span className="text-gray-400">{icon}</span>}
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          {count !== undefined && (
            <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">{count}</span>
          )}
        </div>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

function CollapsibleCard({ title, icon, count, defaultOpen = false, children, className = '' }: {
  title: string
  icon?: React.ReactNode
  count?: number
  defaultOpen?: boolean
  children: React.ReactNode
  className?: string
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={`border border-gray-200 rounded-lg bg-white ${className}`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 rounded-lg"
      >
        <div className="flex items-center gap-2">
          {icon && <span className="text-gray-400">{icon}</span>}
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          {count !== undefined && (
            <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">{count}</span>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <div className="px-4 pb-4 border-t border-gray-100 pt-4">{children}</div>}
    </div>
  )
}

function PapersToggle({ citations }: { citations: Citation[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen(o => !o)}
        className="text-xs text-blue-600 hover:underline flex items-center gap-1"
      >
        <BookOpen className="w-3 h-3" />
        {citations.length} published paper{citations.length !== 1 ? 's' : ''}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          {citations.map((cite, ci) => (
            <div key={ci} className="text-xs">
              <a
                href={cite.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline flex items-start gap-1"
              >
                <ExternalLink className="w-3 h-3 mt-0.5 shrink-0" />
                <span>{cite.title}</span>
              </a>
              <div className="flex items-center gap-2 mt-0.5 ml-4 text-gray-400">
                <span>{cite.source}</span>
                {cite.publicationDate && <span>{cite.publicationDate}</span>}
                <span className={`px-1 py-px rounded text-[10px] ${
                  cite.evidenceLevel === 'high' ? 'bg-green-50 text-green-700 border border-green-200' :
                  cite.evidenceLevel === 'moderate' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                  'bg-gray-50 text-gray-500 border border-gray-200'
                }`}>{cite.evidenceLevel}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// --- Page ---

export default function AppPage() {
  const [patient, setPatient] = useState(defaultPatient)
  const [labs, setLabs] = useState(defaultLabs)
  const [medications, setMedications] = useState<MedEntry[]>(defaultMedications)
  const [newDrugName, setNewDrugName] = useState('')
  const [newDrugDose, setNewDrugDose] = useState('')

  // Interaction data from API
  const [interactions, setInteractions] = useState<InteractionResult[]>([])
  const [riskScore, setRiskScore] = useState<number | null>(null)
  const [riskLevel, setRiskLevel] = useState<string | null>(null)
  const [interactionsLoading, setInteractionsLoading] = useState(false)
  const [interactionsError, setInteractionsError] = useState<string | null>(null)

  const [show3DGraph, setShow3DGraph] = useState(false)
  const [selectedDrug, setSelectedDrug] = useState<string | null>(null)
  const [showDrugModal, setShowDrugModal] = useState(false)
  const [exportingPDF, setExportingPDF] = useState(false)
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel>('all')
  const [medicationSearch, setMedicationSearch] = useState('')
  const [showAnalyzing, setShowAnalyzing] = useState(false)
  const [showCriticalNotice, setShowCriticalNotice] = useState(true)
  const [interactionPage, setInteractionPage] = useState(0)
  const [loadingPapers, setLoadingPapers] = useState(false)
  const INTERACTIONS_PER_PAGE = 5
  const [labPage, setLabPage] = useState(0)
  const LABS_PER_PAGE = 8

  const medicationNames = useMemo(() => medications.map(m => m.name), [medications])
  const medDetails = useMemo(() => {
    const map: Record<string, { dose: string; freq: string }> = {}
    medications.forEach(m => {
      map[m.name.toLowerCase()] = { dose: m.dose, freq: m.freq }
    })
    return map
  }, [medications])
  const criticalCount = interactions.filter(i => i.severity === 'critical').length
  const abnormalLabCount = labs.filter(l => l.status !== 'normal').length

  // Fetch interactions from real API
  const fetchInteractions = useCallback(async (medNames: string[]) => {
    if (medNames.length < 2) {
      setInteractions([])
      setRiskScore(null)
      setRiskLevel(null)
      return
    }

    setInteractionsLoading(true)
    setInteractionsError(null)

    try {
      const res = await fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medications: medNames }),
      })
      const data: InteractionsResponse = await res.json()

      if (data.success) {
        setInteractions(data.interactions)
        setRiskScore(data.riskScore)
        setRiskLevel(data.riskLevel)
        setShowCriticalNotice(data.interactions.some(i => i.severity === 'critical'))
      } else {
        setInteractionsError(data.error || 'Failed to check interactions')
      }
    } catch (err) {
      setInteractionsError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setInteractionsLoading(false)
    }
  }, [])

  const handleFHIRImport = useCallback((result: FHIRImportResult) => {
    if (result.patient) {
      setPatient(result.patient)
    }
    if (result.medications.length > 0) {
      setMedications(result.medications)
    }
    if (result.labs.length > 0) {
      setLabs(result.labs)
      setLabPage(0)
    }
  }, [])

  // Fetch on mount and when medications change
  useEffect(() => {
    fetchInteractions(medicationNames)
  }, [medicationNames, fetchInteractions])

  const filteredMedications = useMemo(() => {
    if (!medicationSearch) return medications
    const query = medicationSearch.toLowerCase()
    return medications.filter(m =>
      m.name.toLowerCase().includes(query) ||
      m.dose.toLowerCase().includes(query) ||
      m.prescriber.toLowerCase().includes(query)
    )
  }, [medicationSearch, medications])

  // Reset page when filter changes or interaction count changes (not when papers load)
  const interactionCount = interactions.length
  useEffect(() => {
    setInteractionPage(0)
  }, [severityFilter, interactionCount])

  const filteredInteractions = useMemo(() => {
    if (severityFilter === 'all') return interactions
    return interactions.filter(i => i.severity === severityFilter)
  }, [severityFilter, interactions])

  const totalPages = Math.ceil(filteredInteractions.length / INTERACTIONS_PER_PAGE)
  const paginatedInteractions = filteredInteractions.slice(
    interactionPage * INTERACTIONS_PER_PAGE,
    (interactionPage + 1) * INTERACTIONS_PER_PAGE
  )

  // Fetch PubMed papers for visible interactions (via server-side proxy to avoid CORS)
  useEffect(() => {
    const needPapers = paginatedInteractions.filter(i => !i.evidence?.citations?.length)
    if (needPapers.length === 0) return

    let cancelled = false
    const pairs = needPapers.map(i => ({ drug1: i.drug1, drug2: i.drug2 }))

    setLoadingPapers(true)
    fetch('/api/pubmed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairs }),
    })
      .then(res => res.json())
      .then(data => {
        if (cancelled || !data.results) return
        const results: Record<string, Citation[]> = data.results
        setInteractions(prev => prev.map(int => {
          const key = `${int.drug1}+${int.drug2}`
          const papers = results[key]
          if (!papers || papers.length === 0) return int
          return {
            ...int,
            evidence: {
              citations: papers,
              summary: `${papers.length} paper${papers.length !== 1 ? 's' : ''} found in PubMed.`,
            }
          }
        }))
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingPapers(false) })

    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactionPage, severityFilter, interactions.length])

  const interactionCounts = useMemo(() => ({
    critical: interactions.filter(i => i.severity === 'critical').length,
    major: interactions.filter(i => i.severity === 'major').length,
    moderate: interactions.filter(i => i.severity === 'moderate').length,
    minor: interactions.filter(i => i.severity === 'minor').length,
  }), [interactions])

  const handleDrugClick = useCallback((drugName: string) => {
    setSelectedDrug(drugName)
    setShowDrugModal(true)
  }, [])

  const addMedication = () => {
    const name = newDrugName.trim()
    if (!name) return
    if (medications.some(m => m.name.toLowerCase() === name.toLowerCase())) return
    setMedications(prev => [...prev, {
      name,
      dose: newDrugDose.trim() || 'Unspecified',
      freq: 'once daily',
      route: 'Oral',
      prescriber: '',
      isNew: true,
    }])
    setNewDrugName('')
    setNewDrugDose('')
  }

  const removeMedication = (name: string) => {
    setMedications(prev => prev.filter(m => m.name !== name))
  }

  const handleExportPDF = useCallback(async () => {
    setExportingPDF(true)
    try {
      await new Promise(r => setTimeout(r, 500))
      downloadReconciliationPDF({
        patient: { name: patient.name, mrn: patient.mrn, age: patient.age, gender: patient.gender },
        medications: medications.map(m => ({
          id: m.name.toLowerCase(), name: m.name, dosage: m.dose, frequency: m.freq,
          route: m.route.toLowerCase() as 'oral', startDate: '',
          status: 'active' as const, source: 'discharge' as const, prescriber: m.prescriber,
        })),
        interactions: interactions.map((int, i) => ({
          id: `int-${i}`,
          drug1: { id: int.drug1.toLowerCase(), name: int.drug1, dosage: '', frequency: '', route: 'oral' as const, startDate: '', status: 'active' as const, source: 'discharge' as const },
          drug2: { id: int.drug2.toLowerCase(), name: int.drug2, dosage: '', frequency: '', route: 'oral' as const, startDate: '', status: 'active' as const, source: 'discharge' as const },
          severity: int.severity, description: int.description, clinicalEffects: [], management: '', evidenceLevel: 'established' as const,
        })),
        labs: labs.map((l, i) => ({
          id: `lab-${i}`, code: '', name: l.name, value: l.value, unit: l.unit,
          referenceRange: { low: parseFloat(l.ref.split('-')[0]) || 0, high: parseFloat(l.ref.split('-')[1]) || 100 },
          status: l.status as 'normal', collectedAt: new Date().toISOString(), source: 'lab',
        })),
        analysis: {
          summary: 'Medication safety analysis generated from FDA OpenFDA and PubMed evidence.',
          riskLevel: (riskLevel || 'low') as 'critical' | 'high' | 'medium' | 'low', riskScore: riskScore || 0,
          keyFindings: interactions.map(i => `${i.drug1} + ${i.drug2}: ${i.severity} — ${i.description}`),
          recommendations: interactions.filter(i => i.severity === 'critical' || i.severity === 'major').map(i => `Review ${i.drug1} + ${i.drug2} combination`),
          reasoning: '', confidence: 0.89,
        },
        generatedAt: new Date(),
      })
    } finally { setExportingPDF(false) }
  }, [interactions, medications, riskLevel, riskScore])

  return (
    <div className="min-h-screen bg-gray-50">
      <AnalyzingOverlay isVisible={showAnalyzing} onComplete={() => setShowAnalyzing(false)} />

      {/* Header */}
      <header className="border-b border-gray-200 sticky top-0 z-40 bg-white">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="font-bold text-gray-900">MedSync</span>
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
              <span className="w-px h-4 bg-gray-200" />
              <span>{patient.name}</span>
              <span className="text-gray-300">/</span>
              <span>{patient.age}yo {patient.gender}</span>
              <span className="text-gray-300">/</span>
              <span className="font-mono text-xs text-gray-400">MRN {patient.mrn}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={handleExportPDF} disabled={exportingPDF} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md disabled:opacity-50">
              {exportingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Export PDF'}
            </button>
            <button onClick={() => window.print()} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md hidden sm:block">Print</button>
            <button onClick={() => fetchInteractions(medicationNames)} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md">
              {interactionsLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Re-analyze'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6 space-y-6">

        {/* FHIR Upload */}
        <FHIRUpload onImport={handleFHIRImport} />

        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Risk Score</p>
            {riskScore !== null ? (
              <>
                <p className="text-2xl font-bold text-gray-900 font-mono">{riskScore}<span className="text-sm font-normal text-gray-400">/100</span></p>
                <p className={`text-xs font-medium mt-0.5 ${riskLevel === 'critical' || riskLevel === 'high' ? 'text-red-600' : riskLevel === 'medium' ? 'text-amber-600' : 'text-green-600'}`}>
                  {riskLevel === 'critical' ? 'Critical' : riskLevel === 'high' ? 'High Risk' : riskLevel === 'medium' ? 'Medium Risk' : 'Low Risk'}
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-400 mt-1">{interactionsLoading ? 'Calculating...' : 'No data'}</p>
            )}
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Medications</p>
            <p className="text-2xl font-bold text-gray-900">{medications.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">{medications.filter(m => m.isNew).length} new</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Interactions</p>
            {interactionsLoading ? (
              <Loader2 className="w-4 h-4 text-gray-300 animate-spin mt-2" />
            ) : (
              <>
                <p className="text-2xl font-bold text-gray-900">{interactions.length}</p>
                {criticalCount > 0 && <p className="text-xs text-red-600 font-medium mt-0.5">{criticalCount} critical</p>}
              </>
            )}
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Lab Results</p>
            <p className="text-2xl font-bold text-gray-900">{labs.length}</p>
            {abnormalLabCount > 0 && <p className="text-xs text-amber-600 font-medium mt-0.5">{abnormalLabCount} abnormal</p>}
          </div>
        </div>

        {/* Critical alert */}
        {showCriticalNotice && criticalCount > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-800">Critical Interaction Detected</p>
                <p className="text-sm text-red-700 mt-0.5">
                  {interactions.filter(i => i.severity === 'critical').map(i => `${i.drug1} + ${i.drug2}`).join('; ')}. Immediate review recommended.
                </p>
              </div>
            </div>
            <button onClick={() => setShowCriticalNotice(false)} className="text-red-300 hover:text-red-500 shrink-0 mt-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Medications + Interactions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Medications */}
          <Card
            title="Medications"
            icon={<FileText className="w-4 h-4" />}
            count={medications.length}
            action={
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-300" />
                <input
                  type="text"
                  value={medicationSearch}
                  onChange={(e) => setMedicationSearch(e.target.value)}
                  placeholder="Filter..."
                  className="pl-8 pr-2 py-1 text-xs border border-gray-200 rounded-md focus:border-gray-400 focus:outline-none w-32 bg-gray-50"
                />
              </div>
            }
          >
            {/* Add medication */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newDrugName}
                onChange={e => setNewDrugName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addMedication()}
                placeholder="Drug name..."
                className="flex-1 px-2.5 py-1.5 text-sm border border-gray-200 rounded-md focus:border-gray-400 focus:outline-none bg-white"
              />
              <input
                type="text"
                value={newDrugDose}
                onChange={e => setNewDrugDose(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addMedication()}
                placeholder="Dose"
                className="w-20 px-2.5 py-1.5 text-sm border border-gray-200 rounded-md focus:border-gray-400 focus:outline-none bg-white"
              />
              <button
                onClick={addMedication}
                disabled={!newDrugName.trim()}
                className="px-2.5 py-1.5 bg-gray-900 text-white text-sm rounded-md hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Dose</TableHead>
                  <TableHead>Frequency</TableHead>
                  <TableHead className="text-right w-16" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMedications.map((med) => (
                  <TableRow key={med.name} className="group">
                    <TableCell className="font-medium text-gray-900">
                      <button onClick={() => handleDrugClick(med.name)} className="hover:underline text-left">
                        {med.name}
                      </button>
                      {med.isNew && (
                        <span className="ml-1.5 text-[10px] uppercase text-blue-600 bg-blue-50 border border-blue-200 rounded px-1 py-px">new</span>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-600 font-mono text-xs">{med.dose}</TableCell>
                    <TableCell className="text-gray-500 text-sm">{med.freq}</TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => removeMedication(med.name)}
                        className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filteredMedications.length === 0 && medications.length > 0 && (
              <p className="text-center py-6 text-gray-400 text-sm">No results for &ldquo;{medicationSearch}&rdquo;</p>
            )}
            {medications.length === 0 && (
              <p className="text-center py-6 text-gray-400 text-sm">Add at least 2 medications to check interactions</p>
            )}
          </Card>

          {/* Interactions */}
          <Card
            title="Interactions"
            icon={<AlertTriangle className="w-4 h-4" />}
            count={interactions.length}
            action={
              interactionsLoading
                ? <Loader2 className="w-3.5 h-3.5 text-gray-300 animate-spin" />
                : <span className="text-xs text-gray-400">{filteredInteractions.length} found</span>
            }
          >
            {interactionsError && (
              <p className="text-sm text-red-600 mb-3">Error: {interactionsError}</p>
            )}

            {interactions.length > 0 && (
              <div className="mb-4">
                <SeverityPills
                  selectedSeverity={severityFilter}
                  onSeverityChange={setSeverityFilter}
                  counts={interactionCounts}
                />
              </div>
            )}

            {interactionsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Loader2 className="w-5 h-5 text-gray-300 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Checking interactions via OpenFDA...</p>
                </div>
              </div>
            ) : filteredInteractions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">
                  {interactions.length === 0
                    ? medications.length < 2 ? 'Add at least 2 medications' : 'No interactions found'
                    : `No ${severityFilter} interactions`
                  }
                </p>
                {severityFilter !== 'all' && interactions.length > 0 && (
                  <button onClick={() => setSeverityFilter('all')} className="text-sm text-blue-600 hover:underline mt-1">Show all</button>
                )}
              </div>
            ) : (
              <div>
                <div className="space-y-3">
                  {paginatedInteractions.map((int, i) => {
                    const globalIndex = interactionPage * INTERACTIONS_PER_PAGE + i
                    return (
                      <div key={globalIndex} className={`border-l-4 rounded-r-md px-3 py-2.5 ${severityColors[int.severity] || 'border-l-gray-300'}`}>
                        <div className="flex items-baseline justify-between mb-1">
                          <h3 className="font-medium text-gray-900 text-sm">{int.drug1} + {int.drug2}</h3>
                          <span className={`text-xs uppercase ${severityTextColors[int.severity] || 'text-gray-400'}`}>
                            {int.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">{int.description}</p>

                        {/* Source line */}
                        <div className="flex items-center gap-3 mt-2 text-xs">
                          {int.source && <span className="text-gray-400">via {int.source}</span>}
                          {int.adverseEventCount != null && int.adverseEventCount > 0 && (
                            <span className="text-gray-400">
                              {int.adverseEventCount.toLocaleString()} FDA adverse event reports
                            </span>
                          )}
                        </div>

                        {/* Papers — collapsed by default to avoid layout shift */}
                        {int.evidence && int.evidence.citations.length > 0 ? (
                          <PapersToggle citations={int.evidence.citations} />
                        ) : loadingPapers && (
                          <div className="mt-2 text-xs text-gray-400 flex items-center gap-1.5">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>Searching PubMed...</span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-400">
                      {interactionPage * INTERACTIONS_PER_PAGE + 1}–{Math.min((interactionPage + 1) * INTERACTIONS_PER_PAGE, filteredInteractions.length)} of {filteredInteractions.length}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setInteractionPage(p => Math.max(0, p - 1))}
                        disabled={interactionPage === 0}
                        className="px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Prev
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <button
                          key={i}
                          onClick={() => setInteractionPage(i)}
                          className={`w-7 h-7 text-xs rounded ${
                            i === interactionPage
                              ? 'bg-gray-900 text-white'
                              : 'text-gray-500 hover:bg-gray-100'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                      <button
                        onClick={() => setInteractionPage(p => Math.min(totalPages - 1, p + 1))}
                        disabled={interactionPage >= totalPages - 1}
                        className="px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Labs + Analysis summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Labs */}
          <Card title="Lab Results" icon={<FlaskConical className="w-4 h-4" />} count={labs.length}>
            {(() => {
              const labTotalPages = Math.ceil(labs.length / LABS_PER_PAGE)
              const paginatedLabs = labs.slice(labPage * LABS_PER_PAGE, (labPage + 1) * LABS_PER_PAGE)
              return (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Test</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedLabs.map((lab, i) => (
                        <TableRow key={labPage * LABS_PER_PAGE + i}>
                          <TableCell className="text-gray-900 font-medium">{lab.name}</TableCell>
                          <TableCell className={`font-mono ${lab.status !== 'normal' ? 'text-red-600 font-semibold' : 'text-gray-900'}`}>
                            {lab.value} <span className="text-gray-400 font-normal text-xs">{lab.unit}</span>
                          </TableCell>
                          <TableCell className="text-gray-400 font-mono text-xs">{lab.ref}</TableCell>
                          <TableCell className="text-right">
                            {lab.status !== 'normal' ? (
                              <span className={`text-xs uppercase px-1.5 py-0.5 rounded ${
                                lab.status === 'high' ? 'text-red-700 bg-red-50 border border-red-200' :
                                lab.status === 'low' ? 'text-amber-700 bg-amber-50 border border-amber-200' :
                                'text-gray-500'
                              }`}>{lab.status}</span>
                            ) : (
                              <span className="text-xs text-green-600">Normal</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {labTotalPages > 1 && (
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                      <span className="text-xs text-gray-400">
                        {labPage * LABS_PER_PAGE + 1}–{Math.min((labPage + 1) * LABS_PER_PAGE, labs.length)} of {labs.length}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setLabPage(p => Math.max(0, p - 1))}
                          disabled={labPage === 0}
                          className="px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          Prev
                        </button>
                        {Array.from({ length: labTotalPages }, (_, i) => (
                          <button
                            key={i}
                            onClick={() => setLabPage(i)}
                            className={`w-7 h-7 text-xs rounded ${
                              i === labPage ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                            }`}
                          >
                            {i + 1}
                          </button>
                        ))}
                        <button
                          onClick={() => setLabPage(p => Math.min(labTotalPages - 1, p + 1))}
                          disabled={labPage >= labTotalPages - 1}
                          className="px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                  {abnormalLabCount > 0 && (
                    <p className={`text-xs text-gray-500 ${labTotalPages > 1 ? 'mt-2' : 'mt-3 pt-3 border-t border-gray-100'}`}>
                      {abnormalLabCount} value(s) outside reference range.
                    </p>
                  )}
                </>
              )
            })()}
          </Card>

          {/* Data sources */}
          <Card title="Data Sources" icon={<BookOpen className="w-4 h-4" />}>
            <div className="space-y-3 text-sm">
              <p className="text-gray-600 leading-relaxed">
                Interaction data is queried in real-time from FDA drug labels via OpenFDA. Evidence citations are fetched from PubMed. Adverse event statistics come from FDA&apos;s FAERS database.
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="border border-gray-200 rounded-md p-2.5">
                  <p className="font-medium text-gray-900">FDA OpenFDA</p>
                  <p className="text-gray-500 mt-0.5">Drug labels &amp; interactions</p>
                </div>
                <div className="border border-gray-200 rounded-md p-2.5">
                  <p className="font-medium text-gray-900">PubMed</p>
                  <p className="text-gray-500 mt-0.5">Research citations</p>
                </div>
                <div className="border border-gray-200 rounded-md p-2.5">
                  <p className="font-medium text-gray-900">FDA FAERS</p>
                  <p className="text-gray-500 mt-0.5">Adverse event reports</p>
                </div>
                <div className="border border-gray-200 rounded-md p-2.5">
                  <p className="font-medium text-gray-900">NLM DailyMed</p>
                  <p className="text-gray-500 mt-0.5">Drug labels &amp; warnings</p>
                </div>
              </div>
              {interactions.length > 0 && (
                <p className="text-xs text-gray-400 pt-2 border-t border-gray-100">
                  {interactions.length} interaction(s) found.{' '}
                  {interactions.filter(i => i.evidence?.citations?.length).length > 0 &&
                    `${interactions.reduce((s, i) => s + (i.evidence?.citations?.length || 0), 0)} PubMed citations loaded.`
                  }
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Graph */}
        <CollapsibleCard title="Interaction Graph" icon={<Network className="w-4 h-4" />} defaultOpen>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">Patient &rarr; medications &rarr; interactions</span>
            <div className="flex text-xs gap-1 bg-gray-100 rounded-md p-0.5">
              <button
                onClick={() => setShow3DGraph(false)}
                className={`p-1.5 rounded ${!show3DGraph ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}
                title="2D View"
              ><Layers className="w-3.5 h-3.5" /></button>
              <button
                onClick={() => setShow3DGraph(true)}
                className={`p-1.5 rounded ${show3DGraph ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'}`}
                title="3D View"
              ><Box className="w-3.5 h-3.5" /></button>
            </div>
          </div>
          <div className="border border-gray-200 rounded-md overflow-hidden">
            {show3DGraph ? (
              <KnowledgeGraph3D
                medications={medicationNames}
                medicationDetails={medDetails}
                patientName={patient.name}
                height={550}
                onNodeClick={(node) => { if (node.type === 'drug') handleDrugClick(node.label) }}
              />
            ) : (
              <KnowledgeGraph
                medications={medicationNames}
                medicationDetails={medDetails}
                patientName={patient.name}
                height={500}
                onNodeClick={(node) => { if (node.type === 'drug') handleDrugClick(node.label) }}
              />
            )}
          </div>
        </CollapsibleCard>
      </main>

      <DrugDetailModal drugName={selectedDrug || ''} isOpen={showDrugModal} onClose={() => { setShowDrugModal(false); setSelectedDrug(null) }} />
    </div>
  )
}

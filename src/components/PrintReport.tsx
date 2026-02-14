'use client'

import { useRef } from 'react'
import { Printer, Download, FileText, AlertTriangle, CheckCircle, Pill, Activity } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ReconciliationResult, Patient, LabResult } from '@/types'
import { cn } from '@/lib/utils'

interface PrintReportProps {
  result: ReconciliationResult
  patient: Patient
  labResults?: LabResult[]
  onClose: () => void
}

export function PrintReport({ result, patient, labResults, onClose }: PrintReportProps) {
  const reportRef = useRef<HTMLDivElement>(null)
  
  const handlePrint = () => {
    const printContent = reportRef.current
    if (!printContent) return
    
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Medication Reconciliation Report - ${patient.name}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.5;
              color: #1e293b;
              padding: 40px;
            }
            .header { 
              border-bottom: 2px solid #3b82f6;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo { font-size: 24px; font-weight: bold; color: #3b82f6; }
            .subtitle { color: #64748b; font-size: 14px; }
            .patient-info { 
              background: #f8fafc;
              padding: 15px;
              border-radius: 8px;
              margin-bottom: 20px;
            }
            .section { margin-bottom: 25px; }
            .section-title { 
              font-size: 16px;
              font-weight: 600;
              color: #0f172a;
              margin-bottom: 10px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .risk-badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 600;
              text-transform: uppercase;
            }
            .risk-low { background: #dcfce7; color: #166534; }
            .risk-medium { background: #fef3c7; color: #92400e; }
            .risk-high { background: #fee2e2; color: #dc2626; }
            .risk-critical { background: #fecaca; color: #b91c1c; }
            .medication-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 13px;
            }
            .medication-table th,
            .medication-table td {
              padding: 10px;
              text-align: left;
              border-bottom: 1px solid #e2e8f0;
            }
            .medication-table th {
              background: #f1f5f9;
              font-weight: 600;
            }
            .interaction-card {
              border: 1px solid #fecaca;
              background: #fef2f2;
              padding: 12px;
              border-radius: 8px;
              margin-bottom: 10px;
            }
            .interaction-title {
              font-weight: 600;
              color: #dc2626;
            }
            .finding-list { list-style: none; }
            .finding-list li {
              padding: 6px 0;
              padding-left: 20px;
              position: relative;
            }
            .finding-list li:before {
              content: "•";
              position: absolute;
              left: 0;
              color: #3b82f6;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              font-size: 11px;
              color: #94a3b8;
            }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `)
    
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 250)
  }
  
  const handleDownloadPDF = async () => {
    // In production, use a library like jspdf or call a backend PDF service
    // For now, we'll trigger print which allows saving as PDF
    handlePrint()
  }
  
  const handleExportJSON = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      patient: {
        name: patient.name,
        mrn: patient.mrn,
        dateOfBirth: patient.dateOfBirth,
        allergies: patient.allergies.map(a => ({
          substance: a.substance,
          severity: a.severity,
          reaction: a.reaction
        }))
      },
      reconciliation: {
        id: result.id,
        timestamp: result.timestamp,
        riskLevel: result.aiAnalysis.riskLevel,
        riskScore: result.aiAnalysis.riskScore,
        summary: result.aiAnalysis.summary,
        medications: result.dischargeMedications.map(m => ({
          name: m.name,
          dosage: m.dosage,
          frequency: m.frequency,
          route: m.route
        })),
        interactions: result.interactions.map(i => ({
          drug1: i.drug1.name,
          drug2: i.drug2.name,
          severity: i.severity,
          description: i.description,
          management: i.management
        })),
        discrepancies: result.discrepancies.map(d => ({
          medication: d.medication.name,
          type: d.type,
          previousValue: d.previousValue,
          currentValue: d.currentValue,
          recommendation: d.recommendation
        })),
        recommendations: result.aiAnalysis.recommendations
      },
      labResults: labResults?.map(l => ({
        name: l.name,
        value: l.value,
        unit: l.unit,
        status: l.status,
        referenceRange: l.referenceRange
      }))
    }
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `medication-reconciliation-${patient.mrn}-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
  
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }
  
  const getRiskClass = (level: string) => {
    switch (level) {
      case 'critical': return 'risk-critical'
      case 'high': return 'risk-high'
      case 'medium': return 'risk-medium'
      default: return 'risk-low'
    }
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Actions Bar */}
        <div className="flex items-center justify-between p-4 border-b bg-slate-50">
          <h2 className="text-lg font-semibold">Reconciliation Report</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button variant="outline" onClick={handleDownloadPDF}>
              <Download className="h-4 w-4 mr-2" />
              Save PDF
            </Button>
            <Button variant="outline" onClick={handleExportJSON}>
              <FileText className="h-4 w-4 mr-2" />
              Export JSON
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
        
        {/* Report Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div ref={reportRef}>
            {/* Header */}
            <div className="header">
              <div className="flex items-center justify-between">
                <div>
                  <div className="logo">MedSync AI</div>
                  <div className="subtitle">Post-Discharge Medication Reconciliation Report</div>
                </div>
                <div className="text-right text-sm text-slate-500">
                  <div>Generated: {new Date().toLocaleString()}</div>
                  <div>Report ID: {result.id}</div>
                </div>
              </div>
            </div>
            
            {/* Patient Info */}
            <div className="patient-info">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Patient:</strong> {patient.name}
                </div>
                <div>
                  <strong>MRN:</strong> {patient.mrn}
                </div>
                <div>
                  <strong>Date of Birth:</strong> {formatDate(patient.dateOfBirth)}
                </div>
                <div>
                  <strong>Analysis Date:</strong> {formatDate(result.timestamp)}
                </div>
                <div className="col-span-2">
                  <strong>Allergies:</strong>{' '}
                  {patient.allergies.length > 0 
                    ? patient.allergies.map(a => `${a.substance} (${a.severity})`).join(', ')
                    : 'No known allergies'
                  }
                </div>
              </div>
            </div>
            
            {/* Risk Assessment */}
            <div className="section">
              <div className="section-title">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Risk Assessment
              </div>
              <div className="flex items-center gap-4">
                <span className={cn("risk-badge", getRiskClass(result.aiAnalysis.riskLevel))}>
                  {result.aiAnalysis.riskLevel} Risk
                </span>
                <span className="text-sm text-slate-600">
                  Score: {result.aiAnalysis.riskScore}/100 • 
                  Confidence: {(result.aiAnalysis.confidence * 100).toFixed(0)}%
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-700">{result.aiAnalysis.summary}</p>
            </div>
            
            {/* Key Findings */}
            <div className="section">
              <div className="section-title">
                <FileText className="h-5 w-5 text-blue-500" />
                Key Findings
              </div>
              <ul className="finding-list text-sm">
                {result.aiAnalysis.keyFindings.map((finding, idx) => (
                  <li key={idx}>{finding}</li>
                ))}
              </ul>
            </div>
            
            {/* Drug Interactions */}
            {result.interactions.length > 0 && (
              <div className="section">
                <div className="section-title">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  Drug Interactions ({result.interactions.length})
                </div>
                {result.interactions.map((interaction) => (
                  <div key={interaction.id} className="interaction-card">
                    <div className="interaction-title">
                      {interaction.drug1.name} ↔ {interaction.drug2.name}
                      <span className={cn(
                        "ml-2 px-2 py-0.5 rounded text-xs uppercase",
                        interaction.severity === 'critical' ? 'bg-red-200 text-red-800' :
                        interaction.severity === 'major' ? 'bg-orange-200 text-orange-800' :
                        'bg-yellow-200 text-yellow-800'
                      )}>
                        {interaction.severity}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{interaction.description}</p>
                    <p className="text-sm mt-1"><strong>Management:</strong> {interaction.management}</p>
                  </div>
                ))}
              </div>
            )}
            
            {/* Medications Table */}
            <div className="section">
              <div className="section-title">
                <Pill className="h-5 w-5 text-blue-500" />
                Discharge Medications ({result.dischargeMedications.length})
              </div>
              <table className="medication-table">
                <thead>
                  <tr>
                    <th>Medication</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Route</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.dischargeMedications.map((med) => (
                    <tr key={med.id}>
                      <td className="font-medium">{med.name}</td>
                      <td>{med.dosage}</td>
                      <td>{med.frequency}</td>
                      <td className="capitalize">{med.route}</td>
                      <td>
                        {result.discrepancies.some(d => d.medication.name === med.name) && (
                          <span className="text-orange-600">Changed</span>
                        )}
                        {!result.previousMedications.some(p => p.name.toLowerCase() === med.name.toLowerCase()) && (
                          <span className="text-emerald-600">New</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Lab Results */}
            {labResults && labResults.length > 0 && (
              <div className="section">
                <div className="section-title">
                  <Activity className="h-5 w-5 text-purple-500" />
                  Relevant Lab Results
                </div>
                <table className="medication-table">
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Value</th>
                      <th>Reference Range</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labResults.map((lab) => (
                      <tr key={lab.id}>
                        <td>{lab.name}</td>
                        <td className="font-medium">{lab.value} {lab.unit}</td>
                        <td>{lab.referenceRange.low} - {lab.referenceRange.high}</td>
                        <td>
                          <span className={cn(
                            lab.status === 'normal' ? 'text-emerald-600' :
                            lab.status.includes('critical') ? 'text-red-600 font-semibold' :
                            'text-orange-600'
                          )}>
                            {lab.status.replace('-', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {/* Recommendations */}
            <div className="section">
              <div className="section-title">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
                Recommendations
              </div>
              <ul className="finding-list text-sm">
                {result.aiAnalysis.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
            
            {/* Clinical Reasoning */}
            <div className="section">
              <div className="section-title">Clinical Reasoning</div>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {result.aiAnalysis.reasoning}
              </p>
            </div>
            
            {/* Footer */}
            <div className="footer">
              <p>
                <strong>DISCLAIMER:</strong> This report is generated by MedSync AI and is intended to 
                assist healthcare providers in medication reconciliation. It should not replace clinical 
                judgment. All findings should be reviewed and verified by a qualified healthcare professional.
              </p>
              <p className="mt-2">
                Data sources: NIH RxNav Drug Interaction Database, PubMed, FDA Drug Labels
              </p>
              <p className="mt-2">
                MedSync AI - TreeHacks 2026 • Powered by Claude AI
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

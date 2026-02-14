/**
 * PDF Report Generation for Medication Reconciliation
 * Uses jsPDF to generate professional medical reports
 */

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { ReconciliationResult, Medication, DrugInteraction, LabResult, AIAnalysis } from '@/types'

interface ReportData {
  patient: {
    name: string
    mrn: string
    dob?: string
    age?: number
    gender?: string
  }
  medications: Medication[]
  interactions: DrugInteraction[]
  labs?: LabResult[]
  analysis: AIAnalysis
  generatedAt: Date
  generatedBy?: string
}

// Color definitions
const COLORS = {
  primary: [37, 99, 235] as [number, number, number],      // Blue
  danger: [239, 68, 68] as [number, number, number],       // Red
  warning: [249, 115, 22] as [number, number, number],     // Orange
  success: [34, 197, 94] as [number, number, number],      // Green
  muted: [100, 116, 139] as [number, number, number],      // Slate
  dark: [15, 23, 42] as [number, number, number],          // Dark slate
}

/**
 * Generate a PDF report from reconciliation data
 */
export function generateReconciliationPDF(data: ReportData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  })
  
  let yPos = 20
  
  // Header
  doc.setFillColor(...COLORS.primary)
  doc.rect(0, 0, 220, 35, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('MedSync AI', 20, 15)
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Post-Discharge Medication Reconciliation Report', 20, 23)
  
  doc.setFontSize(8)
  doc.text(`Generated: ${data.generatedAt.toLocaleString()}`, 20, 30)
  
  yPos = 45
  
  // Patient Info Box
  doc.setDrawColor(...COLORS.muted)
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(15, yPos, 180, 25, 3, 3, 'FD')
  
  doc.setTextColor(...COLORS.dark)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Patient Information', 20, yPos + 8)
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Name: ${data.patient.name}`, 20, yPos + 16)
  doc.text(`MRN: ${data.patient.mrn}`, 80, yPos + 16)
  if (data.patient.age) {
    doc.text(`Age: ${data.patient.age}`, 130, yPos + 16)
  }
  if (data.patient.gender) {
    doc.text(`Sex: ${data.patient.gender}`, 160, yPos + 16)
  }
  
  yPos += 35
  
  // Risk Assessment
  const riskColor = data.analysis.riskLevel === 'critical' || data.analysis.riskLevel === 'high' 
    ? COLORS.danger 
    : data.analysis.riskLevel === 'medium' 
      ? COLORS.warning 
      : COLORS.success
  
  doc.setFillColor(...riskColor)
  doc.roundedRect(15, yPos, 50, 30, 3, 3, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text('RISK SCORE', 25, yPos + 8)
  
  doc.setFontSize(20)
  doc.text(`${data.analysis.riskScore}`, 30, yPos + 22)
  doc.setFontSize(10)
  doc.text('/100', 42, yPos + 22)
  
  // AI Summary
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(...COLORS.muted)
  doc.roundedRect(70, yPos, 125, 30, 3, 3, 'FD')
  
  doc.setTextColor(...COLORS.dark)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('AI Analysis Summary', 75, yPos + 8)
  
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  
  // Wrap text for summary
  const summaryLines = doc.splitTextToSize(data.analysis.summary, 115)
  doc.text(summaryLines.slice(0, 3), 75, yPos + 14)
  
  yPos += 40
  
  // Key Findings
  if (data.analysis.keyFindings.length > 0) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...COLORS.dark)
    doc.text('Key Findings', 15, yPos)
    yPos += 6
    
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    
    for (const finding of data.analysis.keyFindings.slice(0, 5)) {
      doc.setTextColor(...COLORS.warning)
      doc.text('•', 18, yPos)
      doc.setTextColor(...COLORS.dark)
      const lines = doc.splitTextToSize(finding, 170)
      doc.text(lines[0], 23, yPos)
      yPos += 5
    }
    
    yPos += 5
  }
  
  // Recommendations
  if (data.analysis.recommendations.length > 0) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...COLORS.dark)
    doc.text('Recommendations', 15, yPos)
    yPos += 6
    
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    
    for (const rec of data.analysis.recommendations.slice(0, 4)) {
      doc.setTextColor(...COLORS.success)
      doc.text('✓', 18, yPos)
      doc.setTextColor(...COLORS.dark)
      const lines = doc.splitTextToSize(rec, 170)
      doc.text(lines[0], 23, yPos)
      yPos += 5
    }
    
    yPos += 8
  }
  
  // Drug Interactions Table
  if (data.interactions.length > 0) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...COLORS.dark)
    doc.text('Drug Interactions', 15, yPos)
    yPos += 2
    
    const interactionRows = data.interactions.map(i => [
      `${i.drug1.name} + ${i.drug2.name}`,
      i.severity.toUpperCase(),
      i.description.slice(0, 60) + (i.description.length > 60 ? '...' : ''),
    ])
    
    autoTable(doc, {
      startY: yPos,
      head: [['Drug Pair', 'Severity', 'Description']],
      body: interactionRows,
      margin: { left: 15, right: 15 },
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { 
        fillColor: COLORS.primary,
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 25, halign: 'center' },
        2: { cellWidth: 100 },
      },
      didParseCell: (hookData) => {
        if (hookData.column.index === 1 && hookData.section === 'body') {
          const severity = hookData.cell.raw as string
          if (severity === 'CRITICAL') {
            hookData.cell.styles.textColor = COLORS.danger
            hookData.cell.styles.fontStyle = 'bold'
          } else if (severity === 'MAJOR') {
            hookData.cell.styles.textColor = COLORS.warning
            hookData.cell.styles.fontStyle = 'bold'
          }
        }
      },
    })
    
    yPos = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  }
  
  // Check if we need a new page for medications
  if (yPos > 200) {
    doc.addPage()
    yPos = 20
  }
  
  // Medications Table
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...COLORS.dark)
  doc.text('Medication List', 15, yPos)
  yPos += 2
  
  const medRows = data.medications.map(m => [
    m.name,
    m.dosage,
    m.frequency,
    m.route,
    m.status,
    m.source,
  ])
  
  autoTable(doc, {
    startY: yPos,
    head: [['Medication', 'Dose', 'Frequency', 'Route', 'Status', 'Source']],
    body: medRows,
    margin: { left: 15, right: 15 },
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { 
      fillColor: COLORS.primary,
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 35 },
      1: { cellWidth: 25 },
      2: { cellWidth: 30 },
      3: { cellWidth: 25 },
      4: { cellWidth: 25 },
      5: { cellWidth: 30 },
    },
  })
  
  yPos = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  
  // Lab Results (if available)
  if (data.labs && data.labs.length > 0) {
    if (yPos > 220) {
      doc.addPage()
      yPos = 20
    }
    
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...COLORS.dark)
    doc.text('Laboratory Results', 15, yPos)
    yPos += 2
    
    const labRows = data.labs.map(l => [
      l.name,
      `${l.value} ${l.unit}`,
      `${l.referenceRange.low}-${l.referenceRange.high}`,
      l.status.toUpperCase(),
    ])
    
    autoTable(doc, {
      startY: yPos,
      head: [['Test', 'Value', 'Reference', 'Status']],
      body: labRows,
      margin: { left: 15, right: 15 },
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { 
        fillColor: COLORS.primary,
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      didParseCell: (hookData) => {
        if (hookData.column.index === 3 && hookData.section === 'body') {
          const status = hookData.cell.raw as string
          if (status.includes('HIGH') || status.includes('LOW')) {
            hookData.cell.styles.textColor = COLORS.warning
            hookData.cell.styles.fontStyle = 'bold'
          } else if (status.includes('CRITICAL')) {
            hookData.cell.styles.textColor = COLORS.danger
            hookData.cell.styles.fontStyle = 'bold'
          }
        }
      },
    })
  }
  
  // Footer on all pages
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(...COLORS.muted)
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    )
    doc.text(
      'Generated by MedSync AI | Powered by Claude',
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 6,
      { align: 'center' }
    )
    
    // Disclaimer
    doc.setFontSize(6)
    doc.text(
      'DISCLAIMER: This report is AI-generated and should be reviewed by a qualified healthcare professional before clinical use.',
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 3,
      { align: 'center' }
    )
  }
  
  return doc
}

/**
 * Download the PDF report
 */
export function downloadReconciliationPDF(data: ReportData, filename?: string): void {
  const doc = generateReconciliationPDF(data)
  const name = filename || `medication-reconciliation-${data.patient.mrn}-${Date.now()}.pdf`
  doc.save(name)
}

/**
 * Get PDF as base64 for preview
 */
export function getReconciliationPDFBase64(data: ReportData): string {
  const doc = generateReconciliationPDF(data)
  return doc.output('datauristring')
}

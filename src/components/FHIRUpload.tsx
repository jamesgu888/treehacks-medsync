'use client'

import { useState, useCallback, useRef } from 'react'
import { Upload, FileText, AlertCircle, CheckCircle2, X, RefreshCw } from 'lucide-react'
import { parseFHIRBundle, validateFileSize, type FHIRImportResult } from '@/lib/fhir-bundle-parser'

interface FHIRUploadProps {
  onImport: (result: FHIRImportResult) => void
}

type UploadState = 'empty' | 'parsing' | 'preview' | 'imported' | 'error'

export function FHIRUpload({ onImport }: FHIRUploadProps) {
  const [state, setState] = useState<UploadState>('empty')
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<FHIRImportResult | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback(async (file: File) => {
    setFileName(file.name)
    setError(null)

    // Size check
    const sizeError = validateFileSize(file.size)
    if (sizeError) {
      setError(sizeError)
      setState('error')
      return
    }

    // Extension check
    if (!file.name.endsWith('.json') && file.type !== 'application/json') {
      setError('Please upload a JSON file. FHIR Bundles are in JSON format.')
      setState('error')
      return
    }

    setState('parsing')

    try {
      const text = await file.text()
      let json: unknown
      try {
        json = JSON.parse(text)
      } catch {
        setError('Invalid JSON file. Could not parse the file contents.')
        setState('error')
        return
      }

      const parsed = parseFHIRBundle(json)

      // Check if it's actually FHIR data
      const hasData = parsed.patient || parsed.medications.length > 0 || parsed.labs.length > 0
      if (!hasData && parsed.warnings.some(w => w.includes('Not a FHIR Bundle'))) {
        setError('This JSON file is not a FHIR Bundle. Expected a JSON object with resourceType: "Bundle".')
        setState('error')
        return
      }

      setResult(parsed)
      setState('preview')
    } catch {
      setError('Failed to read file.')
      setState('error')
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
    // Reset input so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [processFile])

  const handleImport = useCallback(() => {
    if (result) {
      onImport(result)
      setState('imported')
    }
  }, [result, onImport])

  const handleReset = useCallback(() => {
    setState('empty')
    setResult(null)
    setError(null)
    setFileName('')
  }, [])

  // Compact post-import banner
  if (state === 'imported') {
    return (
      <div className="border border-green-200 bg-green-50/50 rounded-lg px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle2 className="w-4 h-4 text-green-600" />
          <span className="text-green-800 font-medium">
            FHIR data imported from {fileName}
          </span>
          {result && (
            <span className="text-green-600 text-xs">
              ({result.medications.length} meds, {result.labs.length} labs
              {result.conditions.length > 0 ? `, ${result.conditions.length} conditions` : ''})
            </span>
          )}
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1 text-xs text-green-700 hover:text-green-900 hover:bg-green-100 px-2 py-1 rounded"
        >
          <RefreshCw className="w-3 h-3" />
          Re-upload
        </button>
      </div>
    )
  }

  // Preview state with import/cancel
  if (state === 'preview' && result) {
    const hasWarnings = result.warnings.length > 0
    return (
      <div className="border border-gray-200 rounded-lg bg-white">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-900">FHIR Bundle Preview</h3>
            <span className="text-xs text-gray-400">{fileName}</span>
          </div>
          <button onClick={handleReset} className="text-gray-300 hover:text-gray-500">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          {/* Patient info */}
          {result.patient && (
            <div className="text-sm">
              <span className="text-gray-500">Patient:</span>{' '}
              <span className="font-medium text-gray-900">
                {result.patient.name}
              </span>
              {result.patient.age > 0 && (
                <span className="text-gray-500"> — {result.patient.age}yo {result.patient.gender}</span>
              )}
            </div>
          )}

          {/* Summary counts */}
          <div className="flex flex-wrap gap-3 text-sm">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-blue-400 rounded-full" />
              <span className="text-gray-600">
                {result.medications.length} medication{result.medications.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-purple-400 rounded-full" />
              <span className="text-gray-600">
                {result.labs.length} lab result{result.labs.length !== 1 ? 's' : ''}
              </span>
            </div>
            {result.conditions.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-amber-400 rounded-full" />
                <span className="text-gray-600">
                  {result.conditions.length} condition{result.conditions.length !== 1 ? 's' : ''}
                </span>
              </div>
            )}
            {result.allergies.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-red-400 rounded-full" />
                <span className="text-gray-600">
                  {result.allergies.length} allerg{result.allergies.length !== 1 ? 'ies' : 'y'}
                </span>
              </div>
            )}
          </div>

          {/* Medication names preview */}
          {result.medications.length > 0 && (
            <div className="text-xs text-gray-500">
              <span className="font-medium text-gray-600">Medications: </span>
              {result.medications.slice(0, 8).map(m => m.name).join(', ')}
              {result.medications.length > 8 && ` +${result.medications.length - 8} more`}
            </div>
          )}

          {/* Warnings */}
          {hasWarnings && (
            <div className="space-y-1">
              {result.warnings.map((w, i) => (
                <p key={i} className="text-xs text-amber-600 flex items-start gap-1.5">
                  <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />
                  {w}
                </p>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <button
              onClick={handleImport}
              disabled={result.medications.length === 0 && result.labs.length === 0 && !result.patient}
              className="px-3 py-1.5 bg-gray-900 text-white text-sm rounded-md hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Import Data
            </button>
            <button
              onClick={handleReset}
              className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (state === 'error') {
    return (
      <div className="border border-red-200 bg-red-50/50 rounded-lg px-4 py-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-800">Upload Error</p>
            <p className="text-sm text-red-600 mt-0.5">{error}</p>
          </div>
        </div>
        <button onClick={handleReset} className="text-red-300 hover:text-red-500 shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    )
  }

  // Parsing state
  if (state === 'parsing') {
    return (
      <div className="border border-gray-200 rounded-lg bg-white px-4 py-6 flex items-center justify-center gap-2 text-sm text-gray-500">
        <RefreshCw className="w-4 h-4 animate-spin" />
        Parsing FHIR Bundle...
      </div>
    )
  }

  // Default: empty drop zone
  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`border-2 border-dashed rounded-lg px-4 py-5 text-center cursor-pointer transition-colors ${
        dragOver
          ? 'border-blue-400 bg-blue-50/50'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileSelect}
        className="hidden"
      />
      <Upload className={`w-5 h-5 mx-auto mb-1.5 ${dragOver ? 'text-blue-400' : 'text-gray-300'}`} />
      <p className="text-sm text-gray-600">
        <span className="font-medium">Upload FHIR Bundle</span>
        {' '}— drag & drop or click to browse
      </p>
      <p className="text-xs text-gray-400 mt-1">
        Supports Synthea, Epic/MyChart, Apple Health, Cerner exports (.json)
      </p>
    </div>
  )
}

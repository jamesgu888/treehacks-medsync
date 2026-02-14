'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, Calendar, Pill, AlertTriangle, Plus, Trash2, 
  Mic, MicOff, Loader2, CheckCircle, X, FileText,
  Stethoscope, Activity
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Patient, Medication, Allergy, Condition, LabResult, DischargePackage } from '@/types'
import { cn } from '@/lib/utils'

interface NewPatientFormProps {
  onSubmit: (data: DischargePackage) => void
  onCancel: () => void
  isSubmitting?: boolean
}

// Voice recognition hook
function useVoiceInput() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        setIsSupported(true)
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'en-US'
        
        recognitionRef.current.onresult = (event) => {
          let finalTranscript = ''
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript
            }
          }
          if (finalTranscript) {
            setTranscript(prev => prev + ' ' + finalTranscript)
          }
        }
        
        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event.error)
          setIsListening(false)
        }
        
        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
      }
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])
  
  const startListening = () => {
    if (recognitionRef.current) {
      setTranscript('')
      recognitionRef.current.start()
      setIsListening(true)
    }
  }
  
  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }
  
  return { isListening, transcript, isSupported, startListening, stopListening, setTranscript }
}

export function NewPatientForm({ onSubmit, onCancel, isSubmitting }: NewPatientFormProps) {
  const [step, setStep] = useState(1)
  const [patient, setPatient] = useState<Partial<Patient>>({
    name: '',
    dateOfBirth: '',
    gender: 'male',
    mrn: `MRN-${Date.now()}`,
    allergies: [],
    conditions: []
  })
  const [dischargeMedications, setDischargeMedications] = useState<Medication[]>([])
  const [previousMedications, setPreviousMedications] = useState<Medication[]>([])
  const [labResults, setLabResults] = useState<LabResult[]>([])
  const [dischargeSummary, setDischargeSummary] = useState('')
  const [diagnoses, setDiagnoses] = useState<string[]>([])
  
  const voice = useVoiceInput()
  
  // Parse voice input for medications
  useEffect(() => {
    if (voice.transcript && step === 2) {
      parseMedicationFromVoice(voice.transcript)
    }
  }, [voice.transcript])
  
  const parseMedicationFromVoice = (text: string) => {
    // Simple parsing - in production, use AI for better extraction
    const medPattern = /(\w+)\s+(\d+\s*(?:mg|mcg|ml|units?))\s*(?:(once|twice|three times|four times)?\s*(daily|weekly|as needed)?)?/gi
    let match
    
    while ((match = medPattern.exec(text)) !== null) {
      const [, name, dosage, times, frequency] = match
      const freqStr = times && frequency ? `${times} ${frequency}` : frequency || 'once daily'
      
      addMedication({
        id: `med-${Date.now()}-${Math.random()}`,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        dosage,
        frequency: freqStr,
        route: 'oral',
        startDate: new Date().toISOString().split('T')[0],
        status: 'active',
        source: 'discharge'
      }, 'discharge')
      
      voice.setTranscript('')
    }
  }
  
  const addMedication = (med: Medication, list: 'discharge' | 'previous') => {
    if (list === 'discharge') {
      setDischargeMedications(prev => [...prev, med])
    } else {
      setPreviousMedications(prev => [...prev, med])
    }
  }
  
  const removeMedication = (id: string, list: 'discharge' | 'previous') => {
    if (list === 'discharge') {
      setDischargeMedications(prev => prev.filter(m => m.id !== id))
    } else {
      setPreviousMedications(prev => prev.filter(m => m.id !== id))
    }
  }
  
  const addAllergy = () => {
    setPatient(prev => ({
      ...prev,
      allergies: [...(prev.allergies || []), {
        id: `allergy-${Date.now()}`,
        substance: '',
        reaction: '',
        severity: 'moderate' as const,
        criticality: 'low' as const
      }]
    }))
  }
  
  const updateAllergy = (index: number, field: keyof Allergy, value: string) => {
    setPatient(prev => ({
      ...prev,
      allergies: prev.allergies?.map((a, i) => 
        i === index ? { ...a, [field]: value } : a
      )
    }))
  }
  
  const addCondition = () => {
    setPatient(prev => ({
      ...prev,
      conditions: [...(prev.conditions || []), {
        id: `condition-${Date.now()}`,
        code: '',
        display: '',
        clinicalStatus: 'active' as const
      }]
    }))
  }
  
  const handleSubmit = () => {
    const dischargePackage: DischargePackage = {
      patient: patient as Patient,
      dischargeSummary,
      dischargeMedications,
      previousMedications,
      labResults,
      dischargingHospital: 'Stanford Health Care',
      dischargeDate: new Date().toISOString().split('T')[0],
      diagnoses
    }
    onSubmit(dischargePackage)
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Progress Steps */}
      <div className="flex items-center justify-between px-4">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center">
            <button
              onClick={() => setStep(s)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full font-semibold transition-all",
                step === s
                  ? "bg-blue-600 text-white"
                  : step > s
                  ? "bg-emerald-500 text-white"
                  : "bg-slate-200 text-slate-500"
              )}
            >
              {step > s ? <CheckCircle className="h-5 w-5" /> : s}
            </button>
            {s < 4 && (
              <div className={cn(
                "h-1 w-16 sm:w-24 mx-2",
                step > s ? "bg-emerald-500" : "bg-slate-200"
              )} />
            )}
          </div>
        ))}
      </div>
      
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold">
          {step === 1 && "Patient Information"}
          {step === 2 && "Medications"}
          {step === 3 && "Clinical Context"}
          {step === 4 && "Review & Submit"}
        </h2>
      </div>
      
      <AnimatePresence mode="wait">
        {/* Step 1: Patient Info */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Patient Demographics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Full Name</label>
                    <input
                      type="text"
                      value={patient.name}
                      onChange={(e) => setPatient(p => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Date of Birth</label>
                    <input
                      type="date"
                      value={patient.dateOfBirth}
                      onChange={(e) => setPatient(p => ({ ...p, dateOfBirth: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Gender</label>
                    <select
                      value={patient.gender}
                      onChange={(e) => setPatient(p => ({ ...p, gender: e.target.value as Patient['gender'] }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">MRN</label>
                    <input
                      type="text"
                      value={patient.mrn}
                      onChange={(e) => setPatient(p => ({ ...p, mrn: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                {/* Allergies */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-700">Allergies</label>
                    <Button variant="outline" size="sm" onClick={addAllergy}>
                      <Plus className="h-4 w-4 mr-1" /> Add Allergy
                    </Button>
                  </div>
                  {patient.allergies?.map((allergy, idx) => (
                    <div key={allergy.id} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Substance"
                        value={allergy.substance}
                        onChange={(e) => updateAllergy(idx, 'substance', e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Reaction"
                        value={allergy.reaction}
                        onChange={(e) => updateAllergy(idx, 'reaction', e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <select
                        value={allergy.severity}
                        onChange={(e) => updateAllergy(idx, 'severity', e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="mild">Mild</option>
                        <option value="moderate">Moderate</option>
                        <option value="severe">Severe</option>
                      </select>
                    </div>
                  ))}
                </div>
                
                {/* Conditions */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-700">Medical Conditions</label>
                    <Button variant="outline" size="sm" onClick={addCondition}>
                      <Plus className="h-4 w-4 mr-1" /> Add Condition
                    </Button>
                  </div>
                  {patient.conditions?.map((condition, idx) => (
                    <div key={condition.id} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="ICD-10 Code"
                        value={condition.code}
                        onChange={(e) => setPatient(prev => ({
                          ...prev,
                          conditions: prev.conditions?.map((c, i) => 
                            i === idx ? { ...c, code: e.target.value } : c
                          )
                        }))}
                        className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Condition name"
                        value={condition.display}
                        onChange={(e) => setPatient(prev => ({
                          ...prev,
                          conditions: prev.conditions?.map((c, i) => 
                            i === idx ? { ...c, display: e.target.value } : c
                          )
                        }))}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
        
        {/* Step 2: Medications */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {/* Voice Input Section */}
            {voice.isSupported && (
              <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Button
                      variant={voice.isListening ? "destructive" : "default"}
                      onClick={voice.isListening ? voice.stopListening : voice.startListening}
                      className="gap-2"
                    >
                      {voice.isListening ? (
                        <>
                          <MicOff className="h-4 w-4" />
                          Stop Recording
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4" />
                          Voice Input
                        </>
                      )}
                    </Button>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-purple-800">
                        {voice.isListening ? (
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                            Listening... Say medication name and dosage
                          </span>
                        ) : (
                          'Click to add medications by voice'
                        )}
                      </p>
                      {voice.transcript && (
                        <p className="text-xs text-purple-600 mt-1">"{voice.transcript}"</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Discharge Medications */}
            <MedicationListEditor
              title="Discharge Medications"
              description="Medications prescribed at discharge"
              medications={dischargeMedications}
              onAdd={(med) => addMedication(med, 'discharge')}
              onRemove={(id) => removeMedication(id, 'discharge')}
              source="discharge"
            />
            
            {/* Previous Medications */}
            <MedicationListEditor
              title="Previous Medications"
              description="Medications patient was taking before admission"
              medications={previousMedications}
              onAdd={(med) => addMedication(med, 'previous')}
              onRemove={(id) => removeMedication(id, 'previous')}
              source="outpatient"
            />
          </motion.div>
        )}
        
        {/* Step 3: Clinical Context */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Discharge Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <textarea
                  value={dischargeSummary}
                  onChange={(e) => setDischargeSummary(e.target.value)}
                  rows={4}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Brief summary of hospital course, reason for admission, key events..."
                />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="h-5 w-5" />
                  Discharge Diagnoses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-3">
                  {diagnoses.map((dx, idx) => (
                    <Badge key={idx} variant="outline" className="gap-1">
                      {dx}
                      <button onClick={() => setDiagnoses(d => d.filter((_, i) => i !== idx))}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add diagnosis..."
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.currentTarget.value) {
                        setDiagnoses(d => [...d, e.currentTarget.value])
                        e.currentTarget.value = ''
                      }
                    }}
                  />
                  <Button variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Lab Results */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Lab Results (Optional)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <LabResultInput labResults={labResults} setLabResults={setLabResults} />
              </CardContent>
            </Card>
          </motion.div>
        )}
        
        {/* Step 4: Review */}
        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Review Submission</CardTitle>
                <CardDescription>Please verify all information before submitting</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-slate-50 p-4">
                  <h4 className="font-medium mb-2">Patient: {patient.name}</h4>
                  <p className="text-sm text-slate-600">
                    DOB: {patient.dateOfBirth} • MRN: {patient.mrn}
                  </p>
                  <p className="text-sm text-slate-600">
                    Allergies: {patient.allergies?.map(a => a.substance).join(', ') || 'None'}
                  </p>
                </div>
                
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg bg-blue-50 p-4">
                    <h4 className="font-medium text-blue-800 mb-2">
                      Discharge Medications ({dischargeMedications.length})
                    </h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      {dischargeMedications.map(m => (
                        <li key={m.id}>• {m.name} {m.dosage} {m.frequency}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="rounded-lg bg-slate-50 p-4">
                    <h4 className="font-medium text-slate-800 mb-2">
                      Previous Medications ({previousMedications.length})
                    </h4>
                    <ul className="text-sm text-slate-700 space-y-1">
                      {previousMedications.map(m => (
                        <li key={m.id}>• {m.name} {m.dosage} {m.frequency}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                {diagnoses.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Diagnoses</h4>
                    <div className="flex flex-wrap gap-2">
                      {diagnoses.map((dx, idx) => (
                        <Badge key={idx} variant="outline">{dx}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Navigation Buttons */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={step === 1 ? onCancel : () => setStep(s => s - 1)}>
          {step === 1 ? 'Cancel' : 'Back'}
        </Button>
        
        {step < 4 ? (
          <Button onClick={() => setStep(s => s + 1)}>
            Continue
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Analyzing...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Submit for Analysis
              </>
            )}
          </Button>
        )}
      </div>
    </motion.div>
  )
}

// Medication List Editor Sub-component
function MedicationListEditor({
  title,
  description,
  medications,
  onAdd,
  onRemove,
  source
}: {
  title: string
  description: string
  medications: Medication[]
  onAdd: (med: Medication) => void
  onRemove: (id: string) => void
  source: Medication['source']
}) {
  const [newMed, setNewMed] = useState({
    name: '',
    dosage: '',
    frequency: 'once daily',
    route: 'oral' as const
  })
  
  const handleAdd = () => {
    if (newMed.name && newMed.dosage) {
      onAdd({
        id: `med-${Date.now()}-${Math.random()}`,
        ...newMed,
        startDate: new Date().toISOString().split('T')[0],
        status: 'active',
        source
      })
      setNewMed({ name: '', dosage: '', frequency: 'once daily', route: 'oral' })
    }
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="h-5 w-5" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Existing medications */}
        <div className="space-y-2 mb-4">
          {medications.map((med) => (
            <div key={med.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <div>
                <span className="font-medium">{med.name}</span>
                <span className="text-slate-500 ml-2">{med.dosage} • {med.frequency}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onRemove(med.id)}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          ))}
          {medications.length === 0 && (
            <p className="text-center text-sm text-slate-400 py-4">No medications added yet</p>
          )}
        </div>
        
        {/* Add new medication */}
        <div className="flex flex-wrap gap-2 items-end">
          <div className="flex-1 min-w-[150px]">
            <label className="text-xs text-slate-500">Drug Name</label>
            <input
              type="text"
              value={newMed.name}
              onChange={(e) => setNewMed(m => ({ ...m, name: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g., Lisinopril"
            />
          </div>
          <div className="w-24">
            <label className="text-xs text-slate-500">Dosage</label>
            <input
              type="text"
              value={newMed.dosage}
              onChange={(e) => setNewMed(m => ({ ...m, dosage: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="10mg"
            />
          </div>
          <div className="w-32">
            <label className="text-xs text-slate-500">Frequency</label>
            <select
              value={newMed.frequency}
              onChange={(e) => setNewMed(m => ({ ...m, frequency: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="once daily">Once daily</option>
              <option value="twice daily">Twice daily</option>
              <option value="three times daily">Three times daily</option>
              <option value="four times daily">Four times daily</option>
              <option value="as needed">As needed</option>
              <option value="at bedtime">At bedtime</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <Button onClick={handleAdd} disabled={!newMed.name || !newMed.dosage}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Lab Result Input Sub-component
function LabResultInput({
  labResults,
  setLabResults
}: {
  labResults: LabResult[]
  setLabResults: React.Dispatch<React.SetStateAction<LabResult[]>>
}) {
  const [newLab, setNewLab] = useState({
    name: '',
    value: '',
    unit: '',
    low: '',
    high: ''
  })
  
  const commonLabs = [
    { name: 'Creatinine', unit: 'mg/dL', low: 0.7, high: 1.3 },
    { name: 'eGFR', unit: 'mL/min', low: 60, high: 120 },
    { name: 'Potassium', unit: 'mEq/L', low: 3.5, high: 5.0 },
    { name: 'INR', unit: '', low: 2.0, high: 3.0 },
    { name: 'Hemoglobin', unit: 'g/dL', low: 12, high: 16 },
    { name: 'Platelets', unit: 'K/uL', low: 150, high: 400 }
  ]
  
  const addLab = () => {
    const value = parseFloat(newLab.value)
    const low = parseFloat(newLab.low)
    const high = parseFloat(newLab.high)
    
    if (isNaN(value)) return
    
    let status: LabResult['status'] = 'normal'
    if (value < low * 0.5) status = 'critical-low'
    else if (value < low) status = 'low'
    else if (value > high * 1.5) status = 'critical-high'
    else if (value > high) status = 'high'
    
    setLabResults(prev => [...prev, {
      id: `lab-${Date.now()}`,
      code: '',
      name: newLab.name,
      value,
      unit: newLab.unit,
      referenceRange: { low, high },
      status,
      collectedAt: new Date().toISOString(),
      source: 'Manual Entry'
    }])
    
    setNewLab({ name: '', value: '', unit: '', low: '', high: '' })
  }
  
  return (
    <div>
      {/* Quick add buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {commonLabs.map(lab => (
          <Button
            key={lab.name}
            variant="outline"
            size="sm"
            onClick={() => setNewLab({
              name: lab.name,
              value: '',
              unit: lab.unit,
              low: String(lab.low),
              high: String(lab.high)
            })}
          >
            + {lab.name}
          </Button>
        ))}
      </div>
      
      {/* Lab results list */}
      {labResults.length > 0 && (
        <div className="space-y-2 mb-4">
          {labResults.map(lab => (
            <div key={lab.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-2 text-sm">
              <span>{lab.name}: <strong>{lab.value}</strong> {lab.unit}</span>
              <Badge variant={lab.status === 'normal' ? 'success' : lab.status.includes('critical') ? 'critical' : 'moderate'}>
                {lab.status}
              </Badge>
            </div>
          ))}
        </div>
      )}
      
      {/* Add lab form */}
      {newLab.name && (
        <div className="flex flex-wrap gap-2 items-end p-3 bg-blue-50 rounded-lg">
          <div className="flex-1 min-w-[120px]">
            <label className="text-xs text-slate-500">Lab Test</label>
            <input
              type="text"
              value={newLab.name}
              onChange={(e) => setNewLab(l => ({ ...l, name: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="w-20">
            <label className="text-xs text-slate-500">Value</label>
            <input
              type="number"
              value={newLab.value}
              onChange={(e) => setNewLab(l => ({ ...l, value: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              step="0.1"
            />
          </div>
          <div className="w-16">
            <label className="text-xs text-slate-500">Unit</label>
            <input
              type="text"
              value={newLab.unit}
              onChange={(e) => setNewLab(l => ({ ...l, unit: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="w-16">
            <label className="text-xs text-slate-500">Low</label>
            <input
              type="number"
              value={newLab.low}
              onChange={(e) => setNewLab(l => ({ ...l, low: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              step="0.1"
            />
          </div>
          <div className="w-16">
            <label className="text-xs text-slate-500">High</label>
            <input
              type="number"
              value={newLab.high}
              onChange={(e) => setNewLab(l => ({ ...l, high: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              step="0.1"
            />
          </div>
          <Button onClick={addLab} disabled={!newLab.value}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

import type { 
  SpeechRecognitionEvent, 
  SpeechRecognitionInstance, 
  SpeechRecognitionErrorEvent 
} from '@/types/speech.d'

'use client'

import { motion } from 'framer-motion'
import { 
  Pill, 
  Clock, 
  Sun, 
  Moon, 
  Utensils, 
  Printer,
  AlertTriangle,
  Info,
  Heart
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Medication, Patient } from '@/types'
import { cn } from '@/lib/utils'

interface PatientMedicationListProps {
  patient: Patient
  medications: Medication[]
  onPrint?: () => void
}

// Parse frequency to get timing icons
function getTimingInfo(frequency: string): { 
  times: ('morning' | 'afternoon' | 'evening' | 'bedtime')[]
  withFood: boolean
} {
  const lower = frequency.toLowerCase()
  const times: ('morning' | 'afternoon' | 'evening' | 'bedtime')[] = []
  
  if (lower.includes('once daily') || lower.includes('qd')) {
    times.push('morning')
  } else if (lower.includes('twice daily') || lower.includes('bid')) {
    times.push('morning', 'evening')
  } else if (lower.includes('three times') || lower.includes('tid')) {
    times.push('morning', 'afternoon', 'evening')
  } else if (lower.includes('four times') || lower.includes('qid')) {
    times.push('morning', 'afternoon', 'evening', 'bedtime')
  } else if (lower.includes('bedtime') || lower.includes('hs')) {
    times.push('bedtime')
  } else {
    times.push('morning') // default
  }
  
  const withFood = lower.includes('with food') || lower.includes('with meals')
  
  return { times, withFood }
}

export function PatientMedicationList({
  patient,
  medications,
  onPrint
}: PatientMedicationListProps) {
  const handlePrint = () => {
    if (onPrint) {
      onPrint()
    } else {
      window.print()
    }
  }
  
  const activeMeds = medications.filter(m => m.status === 'active')
  
  return (
    <Card className="print:shadow-none print:border-0">
      <CardHeader className="print:pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 print:bg-blue-600">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Your Medications</CardTitle>
              <p className="text-sm text-slate-500">
                {patient.name} • {activeMeds.length} active medication{activeMeds.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          
          <Button onClick={handlePrint} className="print:hidden">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
        
        {/* Allergy warning for print */}
        {patient.allergies.length > 0 && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200">
            <div className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-semibold">Allergies:</span>
              <span>{patient.allergies.map(a => a.substance).join(', ')}</span>
            </div>
          </div>
        )}
      </CardHeader>
      
      <CardContent className="print:pt-0">
        <div className="space-y-4">
          {activeMeds.map((med, idx) => (
            <PatientMedCard key={med.id} medication={med} index={idx} />
          ))}
        </div>
        
        {/* Instructions */}
        <div className="mt-6 p-4 rounded-lg bg-slate-50 print:bg-gray-100">
          <h4 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
            <Info className="h-4 w-4" />
            Important Instructions
          </h4>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>• Take your medications exactly as prescribed</li>
            <li>• Do not stop or change medications without talking to your doctor</li>
            <li>• Bring this list to all medical appointments</li>
            <li>• Tell your pharmacist about all medications you take</li>
            <li>• Call your doctor if you experience any unusual symptoms</li>
          </ul>
        </div>
        
        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500 print:text-slate-600">
          <div className="flex items-center gap-1">
            <Sun className="h-3 w-3 text-amber-500" />
            <span>Morning</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-blue-500" />
            <span>Afternoon</span>
          </div>
          <div className="flex items-center gap-1">
            <Sun className="h-3 w-3 text-orange-500" />
            <span>Evening</span>
          </div>
          <div className="flex items-center gap-1">
            <Moon className="h-3 w-3 text-indigo-500" />
            <span>Bedtime</span>
          </div>
          <div className="flex items-center gap-1">
            <Utensils className="h-3 w-3 text-emerald-500" />
            <span>With food</span>
          </div>
        </div>
        
        {/* Footer for print */}
        <div className="hidden print:block mt-6 pt-4 border-t text-xs text-slate-400">
          <p>Generated by MedSync AI • {new Date().toLocaleDateString()}</p>
          <p>This is not a substitute for professional medical advice.</p>
        </div>
      </CardContent>
    </Card>
  )
}

function PatientMedCard({ medication, index }: { medication: Medication; index: number }) {
  const timing = getTimingInfo(medication.frequency)
  
  const timingIcons = {
    morning: { icon: Sun, color: 'text-amber-500', bg: 'bg-amber-100' },
    afternoon: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-100' },
    evening: { icon: Sun, color: 'text-orange-500', bg: 'bg-orange-100' },
    bedtime: { icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-100' }
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="flex gap-4 p-4 rounded-xl bg-white border border-slate-200 print:border-slate-300"
    >
      {/* Pill icon */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 print:bg-blue-50">
        <Pill className="h-6 w-6 text-blue-600" />
      </div>
      
      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-bold text-slate-900 text-lg">{medication.name}</h3>
          <Badge variant="outline" className="text-xs">
            {medication.dosage}
          </Badge>
        </div>
        
        <p className="text-slate-600 mt-1">
          {medication.frequency}
          {medication.route !== 'oral' && ` (${medication.route})`}
        </p>
        
        {medication.instructions && (
          <p className="text-sm text-blue-700 mt-1 italic">
            📋 {medication.instructions}
          </p>
        )}
      </div>
      
      {/* Timing icons */}
      <div className="flex flex-col items-end gap-1 shrink-0">
        <div className="flex gap-1">
          {timing.times.map((time) => {
            const config = timingIcons[time]
            const Icon = config.icon
            return (
              <div
                key={time}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full',
                  config.bg
                )}
                title={time}
              >
                <Icon className={cn('h-4 w-4', config.color)} />
              </div>
            )
          })}
        </div>
        
        {timing.withFood && (
          <div className="flex items-center gap-1 text-xs text-emerald-600">
            <Utensils className="h-3 w-3" />
            <span>With food</span>
          </div>
        )}
      </div>
    </motion.div>
  )
}

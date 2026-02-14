'use client'

import { motion } from 'framer-motion'
import { 
  FileText, 
  Pill, 
  Search, 
  AlertTriangle, 
  Beaker,
  Network,
  Brain, 
  CheckCircle,
  ArrowRight,
  Clock
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface FlowStep {
  id: string
  icon: React.ComponentType<{ className?: string }>
  label: string
  sublabel: string
  status: 'pending' | 'active' | 'complete'
  duration: string
}

interface ReconciliationFlowProps {
  currentStep?: number
  autoAdvance?: boolean
  onComplete?: () => void
  className?: string
}

export function ReconciliationFlow({ 
  currentStep: propStep,
  autoAdvance = false,
  onComplete,
  className 
}: ReconciliationFlowProps) {
  const [currentStep, setCurrentStep] = useState(propStep ?? -1)
  
  const steps: FlowStep[] = [
    { id: 'import', icon: FileText, label: 'Import Data', sublabel: 'EHR/FHIR fetch', status: 'pending', duration: '0.5s' },
    { id: 'medications', icon: Pill, label: 'Parse Medications', sublabel: 'Extract drug list', status: 'pending', duration: '0.3s' },
    { id: 'lookup', icon: Search, label: 'RxNav Lookup', sublabel: 'Normalize drug IDs', status: 'pending', duration: '0.8s' },
    { id: 'interactions', icon: AlertTriangle, label: 'Check Interactions', sublabel: 'Scan pairwise', status: 'pending', duration: '1.2s' },
    { id: 'labs', icon: Beaker, label: 'Analyze Labs', sublabel: 'Renal/hepatic check', status: 'pending', duration: '0.4s' },
    { id: 'graph', icon: Network, label: 'Build Graph', sublabel: 'Relationship network', status: 'pending', duration: '0.5s' },
    { id: 'ai', icon: Brain, label: 'AI Reasoning', sublabel: 'Claude analysis', status: 'pending', duration: '1.5s' },
    { id: 'complete', icon: CheckCircle, label: 'Complete', sublabel: 'Report ready', status: 'pending', duration: '0.2s' },
  ]
  
  // Update step statuses based on current step
  const stepsWithStatus = steps.map((step, idx) => ({
    ...step,
    status: idx < currentStep ? 'complete' as const : idx === currentStep ? 'active' as const : 'pending' as const
  }))
  
  // Auto-advance through steps
  useEffect(() => {
    if (!autoAdvance || currentStep >= steps.length - 1) return
    
    const durations = [500, 300, 800, 1200, 400, 600, 500, 1500, 200]
    const timer = setTimeout(() => {
      setCurrentStep(s => {
        const next = s + 1
        if (next >= steps.length - 1) {
          onComplete?.()
        }
        return next
      })
    }, durations[currentStep] || 500)
    
    return () => clearTimeout(timer)
  }, [autoAdvance, currentStep, steps.length, onComplete])
  
  // Start auto-advance
  useEffect(() => {
    if (autoAdvance && currentStep === -1) {
      setTimeout(() => setCurrentStep(0), 500)
    }
  }, [autoAdvance, currentStep])
  
  return (
    <div className={cn("relative", className)}>
      {/* Timeline */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-4">
        {stepsWithStatus.map((step, idx) => (
          <div key={step.id} className="flex items-center">
            {/* Step */}
            <motion.div
              className="relative flex flex-col items-center min-w-[80px]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              {/* Icon circle */}
              <motion.div
                className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center mb-2 transition-all",
                  step.status === 'complete' ? 'bg-green-100 text-green-600' :
                  step.status === 'active' ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400 ring-offset-2' :
                  'bg-slate-100 text-slate-400'
                )}
                animate={step.status === 'active' ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5, repeat: step.status === 'active' ? Infinity : 0 }}
              >
                {step.status === 'complete' ? (
                  <CheckCircle className="w-6 h-6" />
                ) : (
                  <step.icon className="w-6 h-6" />
                )}
              </motion.div>
              
              {/* Labels */}
              <p className={cn(
                "text-xs font-semibold text-center",
                step.status === 'active' ? 'text-blue-600' :
                step.status === 'complete' ? 'text-green-600' : 'text-slate-400'
              )}>
                {step.label}
              </p>
              <p className="text-[10px] text-slate-400 text-center">{step.sublabel}</p>
              
              {/* Duration badge */}
              {step.status === 'active' && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-blue-500 text-white text-[10px] rounded-full flex items-center gap-0.5"
                >
                  <Clock className="w-2.5 h-2.5" />
                  {step.duration}
                </motion.div>
              )}
            </motion.div>
            
            {/* Connector arrow */}
            {idx < steps.length - 1 && (
              <motion.div
                className={cn(
                  "mx-1 transition-colors",
                  idx < currentStep ? 'text-green-400' : 'text-slate-200'
                )}
                animate={idx === currentStep - 1 ? { x: [0, 5, 0] } : {}}
                transition={{ duration: 0.5, repeat: idx === currentStep - 1 ? 3 : 0 }}
              >
                <ArrowRight className="w-4 h-4" />
              </motion.div>
            )}
          </div>
        ))}
      </div>
      
      {/* Progress bar */}
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      
      {/* Summary */}
      <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
        <span>Step {Math.max(currentStep + 1, 1)} of {steps.length}</span>
        <span>
          Total: ~6s
        </span>
      </div>
    </div>
  )
}

// Compact horizontal flow for headers/footers
export function FlowIndicator({ step, totalSteps }: { step: number; totalSteps: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: totalSteps }, (_, i) => (
        <motion.div
          key={i}
          className={cn(
            "h-1 rounded-full transition-all",
            i < step ? 'w-4 bg-green-500' :
            i === step ? 'w-6 bg-blue-500' : 'w-2 bg-slate-200'
          )}
          animate={i === step ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.5, repeat: i === step ? Infinity : 0 }}
        />
      ))}
    </div>
  )
}

// Vertical timeline for detailed view
export function ReconciliationTimeline({ 
  events 
}: { 
  events: Array<{
    time: string
    action: string
    details: string
    type: 'info' | 'warning' | 'success' | 'error'
  }>
}) {
  const colors = {
    info: 'bg-blue-100 text-blue-600 border-blue-200',
    warning: 'bg-amber-100 text-amber-600 border-amber-200',
    success: 'bg-green-100 text-green-600 border-green-200',
    error: 'bg-red-100 text-red-600 border-red-200',
  }
  
  return (
    <div className="relative pl-8">
      {/* Timeline line */}
      <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-200" />
      
      {events.map((event, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="relative mb-4 last:mb-0"
        >
          {/* Timeline dot */}
          <div className={cn(
            "absolute -left-5 w-3 h-3 rounded-full border-2",
            colors[event.type]
          )} />
          
          {/* Content */}
          <div className="bg-white rounded-lg border border-slate-200 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-900">{event.action}</span>
              <span className="text-xs text-slate-400">{event.time}</span>
            </div>
            <p className="text-xs text-slate-600">{event.details}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

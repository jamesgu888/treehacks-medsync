'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  X, 
  ChevronRight, 
  Pill, 
  AlertTriangle, 
  Beaker,
  Network,
  Brain,
  Sparkles,
  MapPin
} from 'lucide-react'
import { cn } from '@/lib/utils'

type TabId = 'medications' | 'interactions' | 'labs' | 'enzymes' | 'graph' | 'reasoning'

interface TourStep {
  tab: TabId
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  highlight?: string
  duration: number
}

const tourSteps: TourStep[] = [
  {
    tab: 'medications',
    title: 'Medication List',
    description: 'View all patient medications with sources, prescribers, and interaction flags. New medications from discharge are highlighted in blue.',
    icon: Pill,
    duration: 5000,
  },
  {
    tab: 'interactions',
    title: 'Drug Interactions',
    description: 'AI-detected interactions sorted by severity. Critical and major interactions require immediate attention. Click any drug to see details.',
    icon: AlertTriangle,
    highlight: 'critical',
    duration: 6000,
  },
  {
    tab: 'labs',
    title: 'Lab Results',
    description: 'Recent labs with abnormal values highlighted. Low eGFR indicates reduced kidney function - important for drug dosing.',
    icon: Beaker,
    duration: 4000,
  },
  {
    tab: 'graph',
    title: '3D Knowledge Graph',
    description: 'Interactive visualization of drug relationships, enzyme pathways, and clinical effects. Hover over nodes to see connections.',
    icon: Network,
    duration: 6000,
  },
  {
    tab: 'reasoning',
    title: 'AI Clinical Reasoning',
    description: 'Step-by-step AI analysis showing how conclusions were reached. Includes confidence scores and evidence quality ratings.',
    icon: Brain,
    duration: 5000,
  },
]

interface GuidedTourProps {
  onTabChange: (tab: TabId) => void
  currentTab: TabId
  onStart?: () => void
  onEnd?: () => void
}

export function GuidedTour({ onTabChange, currentTab, onStart, onEnd }: GuidedTourProps) {
  const [isActive, setIsActive] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  
  const currentStep = tourSteps[currentStepIndex]
  
  // Start tour
  const startTour = useCallback(() => {
    setIsActive(true)
    setIsPaused(false)
    setCurrentStepIndex(0)
    setProgress(0)
    onStart?.()
    onTabChange(tourSteps[0].tab)
  }, [onStart, onTabChange])
  
  // End tour
  const endTour = useCallback(() => {
    setIsActive(false)
    setIsPaused(false)
    setCurrentStepIndex(0)
    setProgress(0)
    onEnd?.()
  }, [onEnd])
  
  // Next step
  const nextStep = useCallback(() => {
    if (currentStepIndex < tourSteps.length - 1) {
      const nextIndex = currentStepIndex + 1
      setCurrentStepIndex(nextIndex)
      setProgress(0)
      onTabChange(tourSteps[nextIndex].tab)
    } else {
      endTour()
    }
  }, [currentStepIndex, endTour, onTabChange])
  
  // Previous step
  const prevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1
      setCurrentStepIndex(prevIndex)
      setProgress(0)
      onTabChange(tourSteps[prevIndex].tab)
    }
  }, [currentStepIndex, onTabChange])
  
  // Ref to track if we should advance (avoids setState during render)
  const shouldAdvanceRef = useRef(false)
  
  // Auto-advance logic with separate progress tracking
  useEffect(() => {
    if (!isActive || isPaused) return
    
    const step = tourSteps[currentStepIndex]
    const interval = 50 // Update every 50ms
    const increment = (interval / step.duration) * 100
    
    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + increment
        if (next >= 100) {
          shouldAdvanceRef.current = true
          return 100 // Cap at 100, don't call nextStep here
        }
        return next
      })
    }, interval)
    
    // Separate interval to check if we should advance (outside of setState)
    const advanceTimer = setInterval(() => {
      if (shouldAdvanceRef.current) {
        shouldAdvanceRef.current = false
        nextStep()
      }
    }, 100)
    
    return () => {
      clearInterval(timer)
      clearInterval(advanceTimer)
    }
  }, [isActive, isPaused, currentStepIndex, nextStep])
  
  // Note: Tab syncing is handled directly in startTour, nextStep, prevStep
  // to avoid setState during render issues
  
  return (
    <>
      {/* Start Tour Button */}
      {!isActive && (
        <motion.button
          onClick={startTour}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl",
            "bg-gradient-to-r from-indigo-500 to-purple-600",
            "text-white font-medium text-sm",
            "shadow-lg shadow-purple-500/30",
            "hover:shadow-xl hover:shadow-purple-500/40",
            "transition-all"
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          aria-label="Start guided tour of application features"
        >
          <MapPin className="w-4 h-4" aria-hidden="true" />
          <span>Guided Tour</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </motion.button>
      )}
      
      {/* Tour Overlay */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 min-w-[400px] max-w-lg">
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <motion.div
                    className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <currentStep.icon className="w-4 h-4 text-white" />
                  </motion.div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">{currentStep.title}</h4>
                    <p className="text-xs text-slate-500">Step {currentStepIndex + 1} of {tourSteps.length}</p>
                  </div>
                </div>
                <button 
                  onClick={endTour}
                  className="p-1 hover:bg-slate-100 rounded-lg transition"
                  aria-label="End tour"
                >
                  <X className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </button>
              </div>
              
              {/* Description */}
              <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                {currentStep.description}
              </p>
              
              {/* Progress bar */}
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                <motion.div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
              
              {/* Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    onClick={prevStep}
                    disabled={currentStepIndex === 0}
                    className="p-2 hover:bg-slate-100 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label="Previous step"
                  >
                    <SkipBack className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  </button>
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition"
                    aria-label={isPaused ? "Resume tour" : "Pause tour"}
                  >
                    {isPaused ? (
                      <Play className="w-4 h-4 text-slate-600" aria-hidden="true" />
                    ) : (
                      <Pause className="w-4 h-4 text-slate-600" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    onClick={nextStep}
                    className="p-2 hover:bg-slate-100 rounded-lg transition"
                    aria-label="Next step"
                  >
                    <SkipForward className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  </button>
                </div>
                
                {/* Step dots */}
                <div className="flex items-center gap-1.5">
                  {tourSteps.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setCurrentStepIndex(idx)
                        setProgress(0)
                        onTabChange(tourSteps[idx].tab)
                      }}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all",
                        idx === currentStepIndex 
                          ? "w-4 bg-indigo-500" 
                          : idx < currentStepIndex
                            ? "bg-green-500"
                            : "bg-slate-200"
                      )}
                    />
                  ))}
                </div>
                
                <button
                  onClick={nextStep}
                  className="flex items-center gap-1 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-lg transition"
                >
                  {currentStepIndex === tourSteps.length - 1 ? 'Finish' : 'Next'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// Compact inline tour trigger
export function TourButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg",
        "bg-indigo-100 text-indigo-700 border border-indigo-200",
        "hover:bg-indigo-200 transition-colors text-sm font-medium",
        className
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Sparkles className="w-4 h-4" />
      <span>Take Tour</span>
    </motion.button>
  )
}

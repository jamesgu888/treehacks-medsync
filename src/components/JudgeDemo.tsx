'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Trophy, 
  Clock, 
  ChevronRight,
  Sparkles,
  Pill,
  AlertTriangle,
  Beaker,
  Network,
  Brain,
  Volume2,
  VolumeX,
  Maximize2
} from 'lucide-react'
import { cn } from '@/lib/utils'

type TabId = 'medications' | 'interactions' | 'labs' | 'enzymes' | 'graph' | 'reasoning'

interface DemoStep {
  id: string
  tab: TabId
  title: string
  narration: string
  duration: number // ms
  highlight?: string // element to highlight
  action?: 'click' | 'hover' | 'scroll' | 'expand'
  icon: React.ComponentType<{ className?: string }>
}

// Optimized 3-minute demo script for hackathon judges
const judgeScript: DemoStep[] = [
  {
    id: 'intro',
    tab: 'medications',
    title: 'Patient Overview',
    narration: 'Meet Robert Johnson, 73, just discharged with 8 medications. 30% of patients have dangerous medication discrepancies at discharge.',
    duration: 8000,
    icon: Pill,
  },
  {
    id: 'new-meds',
    tab: 'medications',
    title: 'New Medications',
    narration: 'Three new medications were added during hospitalization, highlighted in blue. Notice Warfarin and Aspirin both have interaction flags.',
    duration: 8000,
    highlight: 'new-med',
    icon: Pill,
  },
  {
    id: 'critical-interaction',
    tab: 'interactions',
    title: 'Critical Interaction Detected',
    narration: 'CRITICAL: Warfarin plus Aspirin significantly increases bleeding risk. This is the #1 cause of anticoagulant-related hospitalizations.',
    duration: 10000,
    highlight: 'critical',
    icon: AlertTriangle,
  },
  {
    id: 'major-interaction',
    tab: 'interactions',
    title: 'Serotonin Syndrome Risk',
    narration: 'Sertraline combined with Tramadol can cause serotonin syndrome - a potentially life-threatening condition. AI recommends acetaminophen as safer alternative.',
    duration: 10000,
    highlight: 'major',
    icon: AlertTriangle,
  },
  {
    id: 'labs',
    tab: 'labs',
    title: 'Lab Results Integration',
    narration: 'eGFR of 38 indicates Stage 3b kidney disease. This affects how medications are cleared - Metformin may need dose adjustment.',
    duration: 8000,
    highlight: 'egfr',
    icon: Beaker,
  },
  {
    id: 'graph-2d',
    tab: 'graph',
    title: 'Knowledge Graph',
    narration: 'Interactive visualization shows drug relationships. Red edges indicate critical interactions. Hover over any node to explore connections.',
    duration: 8000,
    icon: Network,
  },
  {
    id: 'graph-3d',
    tab: 'graph',
    title: '3D Drug Network',
    narration: 'Switch to 3D view for a more immersive visualization. This helps clinicians understand complex multi-drug relationships at a glance.',
    duration: 8000,
    action: 'click',
    highlight: '3d-toggle',
    icon: Network,
  },
  {
    id: 'ai-reasoning',
    tab: 'reasoning',
    title: 'AI Clinical Reasoning',
    narration: 'Claude AI explains its analysis step-by-step, just like a pharmacist would. Each finding includes confidence scores and evidence quality.',
    duration: 12000,
    icon: Brain,
  },
  {
    id: 'summary',
    tab: 'reasoning',
    title: 'Actionable Recommendations',
    narration: 'Final recommendations are prioritized by urgency. One-click export to PDF for documentation. This analysis took less than 5 seconds.',
    duration: 8000,
    icon: Sparkles,
  },
]

// Total duration: ~90 seconds (leaves time for Q&A in 3 min slot)

interface JudgeDemoProps {
  onTabChange: (tab: TabId) => void
  currentTab: TabId
  onAction?: (action: string, target?: string) => void
  className?: string
}

export function JudgeDemo({ onTabChange, currentTab, onAction, className }: JudgeDemoProps) {
  const [isActive, setIsActive] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isMuted, setIsMuted] = useState(true)
  
  const currentStep = judgeScript[currentStepIndex]
  const totalDuration = judgeScript.reduce((acc, step) => acc + step.duration, 0)
  
  // Start demo
  const startDemo = useCallback(() => {
    setIsActive(true)
    setIsPaused(false)
    setCurrentStepIndex(0)
    setProgress(0)
    setElapsedTime(0)
    onTabChange(judgeScript[0].tab)
  }, [onTabChange])
  
  // End demo
  const endDemo = useCallback(() => {
    setIsActive(false)
    setIsPaused(false)
    setCurrentStepIndex(0)
    setProgress(0)
    setElapsedTime(0)
  }, [])
  
  // Reset demo
  const resetDemo = useCallback(() => {
    setCurrentStepIndex(0)
    setProgress(0)
    setElapsedTime(0)
    setIsPaused(false)
    onTabChange(judgeScript[0].tab)
  }, [onTabChange])
  
  // Toggle pause
  const togglePause = useCallback(() => {
    setIsPaused(p => !p)
  }, [])
  
  // Step progression
  const shouldAdvanceRef = useRef(false)
  
  useEffect(() => {
    if (!isActive || isPaused) return
    
    const step = judgeScript[currentStepIndex]
    const interval = 50
    const increment = (interval / step.duration) * 100
    
    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + increment
        if (next >= 100) {
          shouldAdvanceRef.current = true
          return 100
        }
        return next
      })
      setElapsedTime(t => t + interval)
    }, interval)
    
    const advanceTimer = setInterval(() => {
      if (shouldAdvanceRef.current) {
        shouldAdvanceRef.current = false
        if (currentStepIndex < judgeScript.length - 1) {
          const nextIndex = currentStepIndex + 1
          setCurrentStepIndex(nextIndex)
          setProgress(0)
          onTabChange(judgeScript[nextIndex].tab)
          if (judgeScript[nextIndex].action) {
            onAction?.(judgeScript[nextIndex].action!, judgeScript[nextIndex].highlight)
          }
        } else {
          endDemo()
        }
      }
    }, 100)
    
    return () => {
      clearInterval(timer)
      clearInterval(advanceTimer)
    }
  }, [isActive, isPaused, currentStepIndex, onTabChange, onAction, endDemo])
  
  // Sync tab with current step
  useEffect(() => {
    if (isActive && currentStep && currentTab !== currentStep.tab) {
      onTabChange(currentStep.tab)
    }
  }, [isActive, currentStep, currentTab, onTabChange])
  
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }
  
  return (
    <>
      {/* Start Button */}
      {!isActive && (
        <motion.button
          onClick={startDemo}
          className={cn(
            "relative overflow-hidden group",
            "flex items-center gap-3 px-6 py-3 rounded-xl",
            "bg-gradient-to-r from-amber-500 via-orange-500 to-red-500",
            "text-white font-bold text-sm",
            "shadow-lg shadow-orange-500/30",
            "hover:shadow-xl hover:shadow-orange-500/40",
            "transition-all duration-300",
            className
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Shimmer effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
            animate={{ x: ['-200%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          />
          
          <Trophy className="w-5 h-5" />
          <span>Judge Demo</span>
          <span className="px-2 py-0.5 bg-white/20 rounded text-xs">3 min</span>
        </motion.button>
      )}
      
      {/* Demo Control Panel */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-0 left-0 right-0 z-50 p-4"
          >
            <div className="max-w-4xl mx-auto bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
              {/* Top bar with timer */}
              <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-b border-slate-700">
                <div className="flex items-center gap-3">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span className="font-bold text-white">Judge Demo Mode</span>
                  <span className="px-2 py-0.5 bg-amber-500/30 text-amber-200 rounded text-xs">
                    Step {currentStepIndex + 1}/{judgeScript.length}
                  </span>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <Clock className="w-4 h-4" />
                    <span className="font-mono">{formatTime(elapsedTime)}</span>
                    <span className="text-slate-600">/</span>
                    <span className="font-mono text-slate-500">{formatTime(totalDuration)}</span>
                  </div>
                </div>
              </div>
              
              {/* Main content */}
              <div className="p-4">
                {/* Current step */}
                <div className="flex items-start gap-4 mb-4">
                  <motion.div
                    key={currentStep.id}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg"
                  >
                    <currentStep.icon className="w-6 h-6 text-white" />
                  </motion.div>
                  
                  <div className="flex-1">
                    <motion.h4
                      key={currentStep.title}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="font-bold text-white mb-1"
                    >
                      {currentStep.title}
                    </motion.h4>
                    <motion.p
                      key={currentStep.narration}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-slate-300 text-sm leading-relaxed"
                    >
                      {currentStep.narration}
                    </motion.p>
                  </div>
                </div>
                
                {/* Progress bar */}
                <div className="mb-4">
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                
                {/* Step timeline */}
                <div className="flex items-center justify-center gap-1 mb-4 overflow-x-auto pb-2">
                  {judgeScript.map((step, idx) => (
                    <motion.button
                      key={step.id}
                      onClick={() => {
                        setCurrentStepIndex(idx)
                        setProgress(0)
                        onTabChange(step.tab)
                      }}
                      className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                        idx === currentStepIndex 
                          ? "bg-amber-500 text-white scale-110" 
                          : idx < currentStepIndex
                            ? "bg-green-500/30 text-green-400"
                            : "bg-slate-700 text-slate-500 hover:bg-slate-600"
                      )}
                      whileHover={{ scale: idx === currentStepIndex ? 1.1 : 1.05 }}
                    >
                      <step.icon className="w-4 h-4" />
                    </motion.button>
                  ))}
                </div>
                
                {/* Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={resetDemo}
                      className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
                    >
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={togglePause}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition",
                        isPaused 
                          ? "bg-amber-500 text-white hover:bg-amber-600" 
                          : "bg-slate-700 text-white hover:bg-slate-600"
                      )}
                    >
                      {isPaused ? (
                        <>
                          <Play className="w-4 h-4" />
                          Resume
                        </>
                      ) : (
                        <>
                          <Pause className="w-4 h-4" />
                          Pause
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={endDemo}
                      className="px-4 py-2 text-slate-400 hover:text-white rounded-lg transition"
                    >
                      End Demo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Spotlight/highlight overlay */}
      <AnimatePresence>
        {isActive && currentStep.highlight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-40"
          >
            {/* This would highlight specific elements - implementation depends on element refs */}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// Compact version for header
export function JudgeDemoButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold text-sm shadow-lg shadow-orange-500/30 hover:shadow-xl transition-shadow"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Trophy className="w-4 h-4" />
      <span>Judge Demo</span>
    </motion.button>
  )
}

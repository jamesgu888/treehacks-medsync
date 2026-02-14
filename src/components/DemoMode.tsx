'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkles, 
  Zap, 
  Brain, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Rocket,
  Eye,
  Pill,
  Activity,
  Network
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface DemoModeProps {
  onStartDemo: () => void
  onStopDemo: () => void
  isRunning: boolean
  className?: string
}

// Demo steps for the walkthrough
const demoSteps = [
  { id: 'load', label: 'Loading patient data...', icon: Activity, duration: 800 },
  { id: 'scan', label: 'Scanning medications...', icon: Pill, duration: 1000 },
  { id: 'analyze', label: 'AI analyzing interactions...', icon: Brain, duration: 1500 },
  { id: 'graph', label: 'Building knowledge graph...', icon: Network, duration: 1200 },
  { id: 'assess', label: 'Calculating risk score...', icon: Shield, duration: 800 },
  { id: 'complete', label: 'Analysis complete!', icon: CheckCircle, duration: 500 },
]

export function DemoModeButton({ onStartDemo, isRunning, className }: { onStartDemo: () => void; isRunning: boolean; className?: string }) {
  const [isHovered, setIsHovered] = useState(false)
  
  return (
    <motion.button
      onClick={onStartDemo}
      disabled={isRunning}
      className={cn(
        "relative overflow-hidden group",
        "flex items-center gap-2 px-6 py-3 rounded-xl",
        "bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600",
        "text-white font-semibold text-sm",
        "shadow-lg shadow-purple-500/30",
        "hover:shadow-xl hover:shadow-purple-500/40",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        "transition-all duration-300",
        className
      )}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Animated background gradient */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20"
        animate={{
          x: isHovered ? ['-100%', '100%'] : '-100%',
        }}
        transition={{ duration: 1.5, repeat: isHovered ? Infinity : 0 }}
      />
      
      {/* Sparkle particles */}
      <AnimatePresence>
        {isHovered && !isRunning && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full"
                initial={{ 
                  opacity: 0,
                  x: '50%',
                  y: '50%',
                }}
                animate={{
                  opacity: [0, 1, 0],
                  x: `${Math.random() * 100}%`,
                  y: `${Math.random() * 100}%`,
                  scale: [0, 1.5, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.8,
                  delay: i * 0.1,
                  repeat: Infinity,
                  repeatDelay: 0.5,
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>
      
      <div className="relative flex items-center gap-2">
        {isRunning ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Zap className="w-5 h-5" />
            </motion.div>
            <span>Running Demo...</span>
          </>
        ) : (
          <>
            <Rocket className="w-5 h-5" />
            <span>Launch Demo</span>
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <ChevronRight className="w-4 h-4" />
            </motion.div>
          </>
        )}
      </div>
    </motion.button>
  )
}

export function DemoOverlay({ isVisible, currentStep, onClose }: { 
  isVisible: boolean; 
  currentStep: number; 
  onClose: () => void 
}) {
  if (!isVisible) return null
  
  const step = demoSteps[currentStep]
  const Icon = step?.icon || Brain
  const progress = ((currentStep + 1) / demoSteps.length) * 100
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-700 max-w-md w-full mx-4"
          >
            {/* Background particles */}
            <div className="absolute inset-0 overflow-hidden rounded-3xl">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-purple-500/30 rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    y: [-20, 20],
                    opacity: [0.2, 0.5, 0.2],
                  }}
                  transition={{
                    duration: 2 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                />
              ))}
            </div>
            
            {/* Content */}
            <div className="relative z-10 text-center">
              {/* Icon */}
              <motion.div
                className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30"
                animate={{ 
                  scale: [1, 1.05, 1],
                  rotate: step?.id === 'analyze' ? [0, 5, -5, 0] : 0,
                }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Icon className="w-10 h-10 text-white" />
              </motion.div>
              
              {/* Step label */}
              <motion.h3
                key={step?.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl font-bold text-white mb-2"
              >
                {step?.label}
              </motion.h3>
              
              {/* Progress bar */}
              <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden mb-4">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-indigo-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              
              {/* Step indicators */}
              <div className="flex justify-center gap-2 mb-6">
                {demoSteps.map((s, i) => (
                  <motion.div
                    key={s.id}
                    className={cn(
                      "w-2 h-2 rounded-full transition-colors",
                      i <= currentStep ? "bg-purple-500" : "bg-slate-600"
                    )}
                    animate={i === currentStep ? { scale: [1, 1.5, 1] } : {}}
                    transition={{ duration: 0.5, repeat: i === currentStep ? Infinity : 0 }}
                  />
                ))}
              </div>
              
              {/* Skip button */}
              <button
                onClick={onClose}
                className="text-sm text-slate-400 hover:text-white transition"
              >
                Skip Demo →
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Hook for managing demo mode
export function useDemoMode() {
  const [isRunning, setIsRunning] = useState(false)
  const [showOverlay, setShowOverlay] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  
  const startDemo = useCallback(() => {
    setIsRunning(true)
    setShowOverlay(true)
    setCurrentStep(0)
    setIsComplete(false)
  }, [])
  
  const stopDemo = useCallback(() => {
    setIsRunning(false)
    setShowOverlay(false)
    setCurrentStep(0)
  }, [])
  
  // Progress through demo steps
  useEffect(() => {
    if (!isRunning || currentStep >= demoSteps.length) return
    
    const step = demoSteps[currentStep]
    const timer = setTimeout(() => {
      if (currentStep < demoSteps.length - 1) {
        setCurrentStep(s => s + 1)
      } else {
        // Demo complete
        setTimeout(() => {
          setShowOverlay(false)
          setIsComplete(true)
          setIsRunning(false)
        }, 1000)
      }
    }, step.duration)
    
    return () => clearTimeout(timer)
  }, [isRunning, currentStep])
  
  return {
    isRunning,
    showOverlay,
    currentStep,
    isComplete,
    startDemo,
    stopDemo,
    demoSteps,
  }
}

// Confetti celebration when demo completes
export function DemoCompleteConfetti({ show }: { show: boolean }) {
  if (!show) return null
  
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-3 h-3"
          style={{
            left: `${Math.random() * 100}%`,
            background: ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'][i % 6],
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
          }}
          initial={{
            top: '-10%',
            rotate: 0,
            scale: Math.random() * 0.5 + 0.5,
          }}
          animate={{
            top: '110%',
            rotate: Math.random() * 720 - 360,
            x: Math.random() * 200 - 100,
          }}
          transition={{
            duration: Math.random() * 2 + 2,
            delay: Math.random() * 0.5,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  )
}

// Quick feature spotlight for demo
export function FeatureSpotlight({ 
  feature, 
  position, 
  onDismiss 
}: { 
  feature: string; 
  position: { x: number; y: number }; 
  onDismiss: () => void 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="fixed z-50 pointer-events-auto"
      style={{ left: position.x, top: position.y }}
    >
      <div className="relative">
        {/* Pulsing ring */}
        <motion.div
          className="absolute -inset-4 border-2 border-purple-500 rounded-full"
          animate={{ scale: [1, 1.5], opacity: [1, 0] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
        
        {/* Tooltip */}
        <div className="bg-slate-800 text-white px-4 py-2 rounded-lg shadow-xl border border-slate-700 max-w-xs">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="font-semibold text-sm">Feature Highlight</span>
          </div>
          <p className="text-xs text-slate-300">{feature}</p>
          <button 
            onClick={onDismiss}
            className="mt-2 text-xs text-purple-400 hover:text-purple-300"
          >
            Got it →
          </button>
        </div>
      </div>
    </motion.div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  ArrowRight, 
  Sparkles, 
  Pill, 
  AlertTriangle, 
  Mic, 
  FileText,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface OnboardingTourProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

const steps = [
  {
    title: 'Welcome to MedSync AI',
    description: 'An AI-powered medication reconciliation system that helps identify drug interactions, discrepancies, and safety concerns when patients transition between care settings.',
    icon: Sparkles,
    color: 'blue'
  },
  {
    title: 'Add Medications',
    description: 'Enter discharge medications and previous (pre-admission) medications. You can type them manually or use voice input for hands-free entry.',
    icon: Pill,
    color: 'emerald'
  },
  {
    title: 'Voice Input',
    description: 'Click the microphone button and say something like "Lisinopril 10 milligrams once daily". The system will automatically parse and add the medication.',
    icon: Mic,
    color: 'purple'
  },
  {
    title: 'AI Analysis',
    description: 'Our AI analyzes your medications using real data from NIH RxNav, PubMed, and FDA databases. It checks for drug interactions, dose changes, and missing medications.',
    icon: AlertTriangle,
    color: 'orange'
  },
  {
    title: 'Export & Share',
    description: 'Generate printable reports, export to PDF or JSON, and share findings with providers via email. All results include clinical evidence citations.',
    icon: FileText,
    color: 'slate'
  }
]

export function OnboardingTour({ isOpen, onClose, onComplete }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0)
  
  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      onComplete()
    }
  }
  
  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }
  
  const handleSkip = () => {
    onClose()
  }
  
  const step = steps[currentStep]
  const Icon = step.icon
  
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    slate: 'bg-slate-100 text-slate-600'
  }
  
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Progress dots */}
            <div className="flex justify-center gap-1.5 p-4 border-b">
              {steps.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 w-8 rounded-full transition-colors ${
                    idx === currentStep ? 'bg-blue-500' :
                    idx < currentStep ? 'bg-blue-200' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            
            {/* Content */}
            <div className="p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                    className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl mb-6 ${colorClasses[step.color as keyof typeof colorClasses]}`}
                  >
                    <Icon className="h-8 w-8" />
                  </motion.div>
                  
                  <h2 className="text-xl font-bold text-slate-900 mb-3">
                    {step.title}
                  </h2>
                  
                  <p className="text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            
            {/* Navigation */}
            <div className="flex items-center justify-between p-4 border-t bg-slate-50">
              <Button
                variant="ghost"
                onClick={handleSkip}
                className="text-slate-500"
              >
                Skip
              </Button>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  size="icon"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <Button onClick={handleNext}>
                  {currentStep === steps.length - 1 ? (
                    <>
                      Get Started
                      <Sparkles className="h-4 w-4 ml-2" />
                    </>
                  ) : (
                    <>
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Hook to manage first-time user state
export function useOnboarding() {
  const [showOnboarding, setShowOnboarding] = useState(false)
  
  useEffect(() => {
    // Check if user has completed onboarding
    const completed = localStorage.getItem('medrec-onboarding-complete')
    if (!completed) {
      // Small delay to let page render first
      setTimeout(() => setShowOnboarding(true), 500)
    }
  }, [])
  
  const completeOnboarding = () => {
    localStorage.setItem('medrec-onboarding-complete', 'true')
    setShowOnboarding(false)
  }
  
  const resetOnboarding = () => {
    localStorage.removeItem('medrec-onboarding-complete')
    setShowOnboarding(true)
  }
  
  return {
    showOnboarding,
    setShowOnboarding,
    completeOnboarding,
    resetOnboarding
  }
}

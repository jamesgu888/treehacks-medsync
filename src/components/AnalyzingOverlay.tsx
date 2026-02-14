'use client'

import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'

interface AnalyzingOverlayProps {
  isVisible: boolean
  onComplete?: () => void
}

const steps = [
  'Querying drug databases',
  'Checking interactions',
  'Analyzing drug pathways',
  'Running clinical analysis',
  'Computing risk score',
  'Generating report',
]

export function AnalyzingOverlay({ isVisible, onComplete }: AnalyzingOverlayProps) {
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    if (!isVisible) {
      setCurrentStep(0)
      return
    }

    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) return prev + 1
        if (onComplete) setTimeout(onComplete, 600)
        return prev
      })
    }, 1500)

    return () => clearInterval(interval)
  }, [isVisible, currentStep, onComplete])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80">
      <div className="text-center">
        <Loader2 className="w-5 h-5 text-gray-400 animate-spin mx-auto mb-4" />
        <p className="text-sm text-gray-900 font-medium">{steps[currentStep]}</p>
        <p className="text-xs text-gray-400 mt-1">Step {currentStep + 1} of {steps.length}</p>
      </div>
    </div>
  )
}

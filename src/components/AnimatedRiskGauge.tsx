'use client'

import { cn } from '@/lib/utils'

interface RiskScoreProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  animate?: boolean
  showPulse?: boolean
  className?: string
}

export function AnimatedRiskGauge({ score, className }: RiskScoreProps) {
  const level = score >= 80 ? 'Critical' : score >= 60 ? 'High' : score >= 40 ? 'Medium' : 'Low'

  return (
    <div className={cn("text-center", className)}>
      <div className="text-4xl font-bold text-gray-900 font-mono tracking-tight">{score}</div>
      <div className="text-xs text-gray-400 mt-1">out of 100</div>
      <div className={cn(
        "text-xs font-medium mt-2 uppercase tracking-wide",
        score >= 60 ? "text-red-600" : "text-gray-500"
      )}>
        {level}
      </div>
    </div>
  )
}

export function RiskBadge({ score, className }: { score: number; className?: string }) {
  return (
    <span className={cn("text-xs font-mono text-gray-600", className)}>
      {score}/100
    </span>
  )
}

export function VitalRiskDisplay({ score, label = "Risk Score" }: { score: number; label?: string }) {
  return (
    <div className="text-sm">
      <span className="text-gray-400">{label}: </span>
      <span className="font-mono font-medium text-gray-900">{score}/100</span>
    </div>
  )
}

'use client'

import { cn } from '@/lib/utils'

interface QuickStatsProps {
  medicationCount: number
  interactionCount: number
  criticalCount: number
  labCount: number
  riskScore: number
  analysisTime?: number
  className?: string
}

export function QuickStats({
  medicationCount,
  interactionCount,
  criticalCount,
  labCount,
  riskScore,
  analysisTime = 4.2,
  className
}: QuickStatsProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-gray-400", className)}>
      <span>{medicationCount} medications</span>
      <span>{interactionCount} interactions</span>
      {criticalCount > 0 && <span className="text-red-600 font-medium">{criticalCount} critical</span>}
      <span>{labCount} labs</span>
      <span>Risk {riskScore}/100</span>
      <span>{analysisTime}s analysis</span>
    </div>
  )
}

export function StatsBar({
  medicationCount,
  interactionCount,
  criticalCount,
  className
}: {
  medicationCount: number
  interactionCount: number
  criticalCount: number
  className?: string
}) {
  return (
    <div className={cn("flex items-center gap-4 text-xs text-gray-400", className)}>
      <span>{medicationCount} meds</span>
      <span>{interactionCount} interactions</span>
      {criticalCount > 0 && <span className="text-red-600">{criticalCount} critical</span>}
    </div>
  )
}

export function LiveStats({ className }: { className?: string }) {
  return (
    <div className={cn("text-xs text-gray-400", className)}>
      Connected
    </div>
  )
}

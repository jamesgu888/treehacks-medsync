'use client'

import { cn } from '@/lib/utils'

export type SeverityLevel = 'all' | 'critical' | 'major' | 'moderate' | 'minor'

interface SeverityFilterProps {
  selectedSeverity: SeverityLevel
  onSeverityChange: (severity: SeverityLevel) => void
  counts?: {
    critical: number
    major: number
    moderate: number
    minor: number
  }
  className?: string
}

const levels: { id: SeverityLevel; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'critical', label: 'Critical' },
  { id: 'major', label: 'Major' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'minor', label: 'Minor' },
]

export function SeverityPills({
  selectedSeverity,
  onSeverityChange,
  counts,
  className,
}: SeverityFilterProps) {
  return (
    <div className={cn("flex gap-4 text-sm", className)}>
      {levels.map((level) => {
        const count = level.id === 'all' ? undefined : counts?.[level.id]
        const isActive = selectedSeverity === level.id
        return (
          <button
            key={level.id}
            onClick={() => onSeverityChange(level.id)}
            className={cn(
              isActive
                ? "text-gray-900 font-medium"
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            {level.label}
            {count !== undefined && count > 0 && (
              <span className="ml-1 text-gray-300">{count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

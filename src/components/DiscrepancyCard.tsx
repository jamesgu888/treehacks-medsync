'use client'

import { motion } from 'framer-motion'
import { 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Minus, 
  RefreshCw,
  Clock
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { MedicationDiscrepancy } from '@/types'
import { cn } from '@/lib/utils'

interface DiscrepancyCardProps {
  discrepancy: MedicationDiscrepancy
  index: number
}

const typeConfig = {
  'dose-change': {
    icon: RefreshCw,
    label: 'Dose Change',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    badge: 'moderate' as const
  },
  'frequency-change': {
    icon: Clock,
    label: 'Frequency Change',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    badge: 'info' as const
  },
  'new': {
    icon: Plus,
    label: 'New Medication',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    badge: 'success' as const
  },
  'stopped': {
    icon: Minus,
    label: 'Discontinued',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'major' as const
  },
  'missing': {
    icon: AlertTriangle,
    label: 'Missing',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    badge: 'moderate' as const
  }
}

export function DiscrepancyCard({ discrepancy, index }: DiscrepancyCardProps) {
  const config = typeConfig[discrepancy.type]
  const Icon = config.icon
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={cn('border-2', config.border, config.bg)}>
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl shrink-0',
              config.bg,
              'border',
              config.border
            )}>
              <Icon className={cn('h-5 w-5', config.color)} />
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-slate-900">
                  {discrepancy.medication.name}
                </h3>
                <Badge variant={config.badge}>{config.label}</Badge>
                {discrepancy.requiresAttention && (
                  <Badge variant="critical" className="animate-pulse">
                    Needs Review
                  </Badge>
                )}
              </div>
              
              {/* Change details */}
              {(discrepancy.previousValue || discrepancy.currentValue) && (
                <div className="mt-2 flex items-center gap-2 text-sm">
                  {discrepancy.previousValue && (
                    <span className="text-slate-500 line-through">
                      {discrepancy.previousValue}
                    </span>
                  )}
                  {discrepancy.previousValue && discrepancy.currentValue && (
                    <ArrowUpRight className="h-4 w-4 text-slate-400" />
                  )}
                  {discrepancy.currentValue && (
                    <span className={cn('font-medium', config.color)}>
                      {discrepancy.currentValue}
                    </span>
                  )}
                </div>
              )}
              
              {/* Recommendation */}
              <p className="mt-2 text-sm text-slate-600">
                💡 {discrepancy.recommendation}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Summary component for discrepancies
export function DiscrepancySummary({ 
  discrepancies 
}: { 
  discrepancies: MedicationDiscrepancy[] 
}) {
  const counts = {
    new: discrepancies.filter(d => d.type === 'new').length,
    stopped: discrepancies.filter(d => d.type === 'stopped').length,
    'dose-change': discrepancies.filter(d => d.type === 'dose-change').length,
    'frequency-change': discrepancies.filter(d => d.type === 'frequency-change').length,
  }
  
  const needsAttention = discrepancies.filter(d => d.requiresAttention).length
  
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      <SummaryTile 
        count={counts.new} 
        label="New" 
        color="emerald" 
        icon={Plus}
      />
      <SummaryTile 
        count={counts.stopped} 
        label="Stopped" 
        color="red" 
        icon={Minus}
      />
      <SummaryTile 
        count={counts['dose-change']} 
        label="Dose Changes" 
        color="orange" 
        icon={RefreshCw}
      />
      <SummaryTile 
        count={needsAttention} 
        label="Need Review" 
        color="amber" 
        icon={AlertTriangle}
      />
    </div>
  )
}

function SummaryTile({ 
  count, 
  label, 
  color, 
  icon: Icon 
}: { 
  count: number
  label: string
  color: 'emerald' | 'red' | 'orange' | 'amber'
  icon: React.ElementType
}) {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
    amber: 'bg-amber-50 text-amber-600 border-amber-200',
  }
  
  return (
    <div className={cn(
      'flex items-center gap-3 rounded-xl border p-3',
      colors[color]
    )}>
      <Icon className="h-5 w-5" />
      <div>
        <p className="text-2xl font-bold">{count}</p>
        <p className="text-xs">{label}</p>
      </div>
    </div>
  )
}

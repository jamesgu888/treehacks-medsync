'use client'

import { motion } from 'framer-motion'
import { 
  ArrowRight, 
  Plus, 
  Minus, 
  RefreshCw, 
  Equal, 
  AlertTriangle,
  Pill
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Medication } from '@/types'
import { cn } from '@/lib/utils'

interface MedicationComparisonProps {
  previousMeds: Medication[]
  dischargeMeds: Medication[]
}

type ChangeType = 'unchanged' | 'new' | 'stopped' | 'dose-increased' | 'dose-decreased' | 'frequency-changed'

interface ComparisonItem {
  name: string
  previous?: Medication
  discharge?: Medication
  changeType: ChangeType
}

export function MedicationComparison({
  previousMeds,
  dischargeMeds
}: MedicationComparisonProps) {
  // Build comparison list
  const comparisons: ComparisonItem[] = []
  
  // Process discharge medications
  for (const discharge of dischargeMeds) {
    const previous = previousMeds.find(
      p => p.name.toLowerCase() === discharge.name.toLowerCase()
    )
    
    if (!previous) {
      comparisons.push({
        name: discharge.name,
        discharge,
        changeType: 'new'
      })
    } else {
      // Compare dosages
      const prevDose = parseDose(previous.dosage)
      const dischargeDose = parseDose(discharge.dosage)
      
      let changeType: ChangeType = 'unchanged'
      
      if (previous.frequency !== discharge.frequency) {
        changeType = 'frequency-changed'
      } else if (dischargeDose > prevDose) {
        changeType = 'dose-increased'
      } else if (dischargeDose < prevDose) {
        changeType = 'dose-decreased'
      }
      
      comparisons.push({
        name: discharge.name,
        previous,
        discharge,
        changeType
      })
    }
  }
  
  // Find stopped medications
  for (const previous of previousMeds) {
    const exists = dischargeMeds.some(
      d => d.name.toLowerCase() === previous.name.toLowerCase()
    )
    
    if (!exists) {
      comparisons.push({
        name: previous.name,
        previous,
        changeType: 'stopped'
      })
    }
  }
  
  // Sort: changes first, then unchanged
  comparisons.sort((a, b) => {
    if (a.changeType === 'unchanged' && b.changeType !== 'unchanged') return 1
    if (a.changeType !== 'unchanged' && b.changeType === 'unchanged') return -1
    return a.name.localeCompare(b.name)
  })
  
  const changeCount = comparisons.filter(c => c.changeType !== 'unchanged').length
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-blue-500" />
            Side-by-Side Comparison
          </CardTitle>
          {changeCount > 0 && (
            <Badge variant="moderate">
              {changeCount} change{changeCount !== 1 ? 's' : ''}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {/* Header */}
          <div className="grid grid-cols-[1fr,auto,1fr] gap-4 pb-2 border-b text-xs font-semibold text-slate-500 uppercase">
            <div>Previous</div>
            <div className="w-8" />
            <div>Discharge</div>
          </div>
          
          {/* Medications */}
          {comparisons.map((item, idx) => (
            <ComparisonRow key={item.name} item={item} index={idx} />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function ComparisonRow({ item, index }: { item: ComparisonItem; index: number }) {
  const config = getChangeConfig(item.changeType)
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.02 }}
      className={cn(
        'grid grid-cols-[1fr,auto,1fr] gap-4 py-2 px-3 rounded-lg items-center',
        config.bgClass
      )}
    >
      {/* Previous */}
      <div className={cn(
        'text-sm',
        item.changeType === 'new' && 'text-slate-400 italic'
      )}>
        {item.previous ? (
          <>
            <span className="font-medium">{item.previous.name}</span>
            <br />
            <span className="text-slate-500">{item.previous.dosage} {item.previous.frequency}</span>
          </>
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </div>
      
      {/* Arrow/Icon */}
      <div className={cn(
        'flex items-center justify-center w-8 h-8 rounded-full',
        config.iconBgClass
      )}>
        <config.icon className={cn('h-4 w-4', config.iconClass)} />
      </div>
      
      {/* Discharge */}
      <div className={cn(
        'text-sm',
        item.changeType === 'stopped' && 'text-slate-400 italic'
      )}>
        {item.discharge ? (
          <>
            <span className="font-medium">{item.discharge.name}</span>
            <br />
            <span className={cn(
              'text-slate-500',
              item.changeType !== 'unchanged' && config.textClass
            )}>
              {item.discharge.dosage} {item.discharge.frequency}
            </span>
          </>
        ) : (
          <span className="text-slate-400 line-through">{item.name}</span>
        )}
      </div>
    </motion.div>
  )
}

function getChangeConfig(changeType: ChangeType) {
  switch (changeType) {
    case 'new':
      return {
        icon: Plus,
        iconClass: 'text-emerald-600',
        iconBgClass: 'bg-emerald-100',
        bgClass: 'bg-emerald-50',
        textClass: 'text-emerald-700 font-medium'
      }
    case 'stopped':
      return {
        icon: Minus,
        iconClass: 'text-red-600',
        iconBgClass: 'bg-red-100',
        bgClass: 'bg-red-50',
        textClass: 'text-red-700'
      }
    case 'dose-increased':
      return {
        icon: ArrowRight,
        iconClass: 'text-orange-600',
        iconBgClass: 'bg-orange-100',
        bgClass: 'bg-orange-50',
        textClass: 'text-orange-700 font-medium'
      }
    case 'dose-decreased':
      return {
        icon: ArrowRight,
        iconClass: 'text-blue-600',
        iconBgClass: 'bg-blue-100',
        bgClass: 'bg-blue-50',
        textClass: 'text-blue-700 font-medium'
      }
    case 'frequency-changed':
      return {
        icon: RefreshCw,
        iconClass: 'text-purple-600',
        iconBgClass: 'bg-purple-100',
        bgClass: 'bg-purple-50',
        textClass: 'text-purple-700 font-medium'
      }
    default:
      return {
        icon: Equal,
        iconClass: 'text-slate-400',
        iconBgClass: 'bg-slate-100',
        bgClass: 'bg-transparent',
        textClass: 'text-slate-600'
      }
  }
}

function parseDose(dosage: string): number {
  const match = dosage.match(/[\d.]+/)
  return match ? parseFloat(match[0]) : 0
}

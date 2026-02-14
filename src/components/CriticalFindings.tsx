'use client'

import {
  AlertOctagon,
  AlertTriangle,
  ShieldAlert,
  Pill,
  Heart,
  Activity,
  Zap
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ReconciliationResult, LabResult } from '@/types'
import { cn } from '@/lib/utils'

interface CriticalFindingsProps {
  result: ReconciliationResult
  labResults?: LabResult[]
}

interface Finding {
  type: 'critical' | 'major' | 'warning' | 'info'
  category: 'interaction' | 'discrepancy' | 'lab' | 'allergy' | 'polypharmacy'
  title: string
  description: string
  action?: string
}

export function CriticalFindings({ result, labResults }: CriticalFindingsProps) {
  const findings: Finding[] = []

  // Critical/major interactions
  result.interactions
    .filter(i => i.severity === 'critical' || i.severity === 'major')
    .forEach(interaction => {
      findings.push({
        type: interaction.severity === 'critical' ? 'critical' : 'major',
        category: 'interaction',
        title: `${interaction.drug1.name} + ${interaction.drug2.name}`,
        description: interaction.description,
        action: interaction.management
      })
    })

  // Discrepancies requiring attention
  result.discrepancies
    .filter(d => d.requiresAttention)
    .forEach(disc => {
      findings.push({
        type: 'warning',
        category: 'discrepancy',
        title: `${disc.medication.name}: ${disc.type.replace('-', ' ')}`,
        description: disc.recommendation
      })
    })

  // Critical lab values
  labResults
    ?.filter(l => l.status.includes('critical'))
    .forEach(lab => {
      findings.push({
        type: 'critical',
        category: 'lab',
        title: `Critical ${lab.name}`,
        description: `${lab.value} ${lab.unit} (normal: ${lab.referenceRange.low}-${lab.referenceRange.high})`,
        action: 'Requires immediate clinical review'
      })
    })

  // High risk score
  if (result.aiAnalysis.riskScore >= 70) {
    findings.push({
      type: 'major',
      category: 'polypharmacy',
      title: 'High Risk Score',
      description: `Risk score of ${result.aiAnalysis.riskScore}/100 indicates significant safety concerns`,
      action: 'Recommend pharmacist consultation before discharge'
    })
  }

  // Polypharmacy warning
  if (result.dischargeMedications.length >= 10) {
    findings.push({
      type: 'warning',
      category: 'polypharmacy',
      title: 'Polypharmacy Alert',
      description: `Patient on ${result.dischargeMedications.length} medications. Increased risk of adverse events.`,
      action: 'Consider medication review for deprescribing opportunities'
    })
  }

  // Sort by severity
  findings.sort((a, b) => {
    const order = { critical: 0, major: 1, warning: 2, info: 3 }
    return order[a.type] - order[b.type]
  })

  if (findings.length === 0) {
    return (
      <Card className="border-emerald-200 bg-emerald-50">
        <CardContent className="p-6 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <Heart className="h-8 w-8 text-emerald-600" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-emerald-800 mb-2">
            No Critical Findings
          </h3>
          <p className="text-emerald-700">
            No critical safety concerns were identified. Standard monitoring recommended.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-red-200 bg-red-50 overflow-hidden">
      <CardHeader className="border-b border-red-100 bg-red-50">
        <CardTitle className="flex items-center gap-2 text-red-800">
          <ShieldAlert className="h-5 w-5" />
          Critical Findings ({findings.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-3">
          {findings.map((finding, idx) => (
            <FindingItem key={idx} finding={finding} />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function FindingItem({ finding }: { finding: Finding }) {
  const config = {
    critical: {
      icon: AlertOctagon,
      border: 'border-red-300',
      bg: 'bg-red-50',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      titleColor: 'text-red-800',
      badge: 'critical' as const
    },
    major: {
      icon: AlertTriangle,
      border: 'border-orange-300',
      bg: 'bg-orange-50',
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
      titleColor: 'text-orange-800',
      badge: 'major' as const
    },
    warning: {
      icon: AlertTriangle,
      border: 'border-amber-300',
      bg: 'bg-amber-50',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      titleColor: 'text-amber-800',
      badge: 'moderate' as const
    },
    info: {
      icon: Activity,
      border: 'border-blue-300',
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-800',
      badge: 'info' as const
    }
  }[finding.type]

  const Icon = config.icon

  const categoryIcons = {
    interaction: Zap,
    discrepancy: Pill,
    lab: Activity,
    allergy: AlertTriangle,
    polypharmacy: Pill
  }

  const CategoryIcon = categoryIcons[finding.category]

  return (
    <div
      className={cn(
        'flex gap-3 p-3 rounded-lg border',
        config.border,
        config.bg
      )}
    >
      <div className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
        config.iconBg
      )}>
        <Icon className={cn('h-5 w-5', config.iconColor)} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className={cn('font-semibold', config.titleColor)}>
            {finding.title}
          </h4>
          <Badge variant={config.badge} className="text-xs">
            {finding.type}
          </Badge>
          <Badge variant="outline" className="text-xs gap-1">
            <CategoryIcon className="h-3 w-3" />
            {finding.category}
          </Badge>
        </div>

        <p className="text-sm text-slate-600 mt-1">
          {finding.description}
        </p>

        {finding.action && (
          <p className="text-sm text-slate-700 mt-2 font-medium flex items-center gap-1">
            <span className="text-blue-600">&rarr;</span>
            {finding.action}
          </p>
        )}
      </div>
    </div>
  )
}

'use client'

import { AlertTriangle, AlertCircle, Info, ChevronDown, Pill, Stethoscope, BookOpen, ExternalLink, FileText, Database } from 'lucide-react'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { DrugInteraction } from '@/types'
import { cn } from '@/lib/utils'

interface InteractionCardProps {
  interaction: DrugInteraction
  onExplainMore?: () => void
}

const severityConfig = {
  critical: {
    icon: AlertTriangle,
    badge: 'critical' as const,
    bg: 'bg-red-50 border-red-200',
    iconBg: 'bg-red-100 text-red-600',
    title: 'text-red-800',
  },
  major: {
    icon: AlertTriangle,
    badge: 'major' as const,
    bg: 'bg-orange-50 border-orange-200',
    iconBg: 'bg-orange-100 text-orange-600',
    title: 'text-orange-800',
  },
  moderate: {
    icon: AlertCircle,
    badge: 'moderate' as const,
    bg: 'bg-yellow-50 border-yellow-200',
    iconBg: 'bg-yellow-100 text-yellow-600',
    title: 'text-yellow-800',
  },
  minor: {
    icon: Info,
    badge: 'minor' as const,
    bg: 'bg-blue-50 border-blue-200',
    iconBg: 'bg-blue-100 text-blue-600',
    title: 'text-blue-800',
  },
}

export function InteractionCard({ interaction, onExplainMore }: InteractionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const config = severityConfig[interaction.severity]
  const Icon = config.icon

  return (
    <Card className={cn("border-2", config.bg)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", config.iconBg)}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className={cn("text-lg", config.title)}>
                  Drug Interaction Detected
                </CardTitle>
                <Badge variant={config.badge} className="uppercase">
                  {interaction.severity}
                </Badge>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-700">
                {interaction.drug1.name} &harr; {interaction.drug2.name}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="shrink-0"
          >
            <ChevronDown className={cn(
              "h-5 w-5 transition-transform",
              isExpanded && "rotate-180"
            )} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-sm text-slate-700">{interaction.description}</p>

        {isExpanded && (
          <div className="mt-4 space-y-4">
            {/* Mechanism */}
            {interaction.mechanism && (
              <div className="rounded-lg bg-white p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <BookOpen className="h-3.5 w-3.5" />
                  Mechanism
                </div>
                <p className="text-sm text-slate-700">{interaction.mechanism}</p>
              </div>
            )}

            {/* Clinical Effects */}
            <div className="rounded-lg bg-white p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Stethoscope className="h-3.5 w-3.5" />
                Clinical Effects
              </div>
              <div className="flex flex-wrap gap-2">
                {interaction.clinicalEffects.map((effect, idx) => (
                  <Badge key={idx} variant="outline" className="bg-white">
                    {effect}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Management */}
            <div className="rounded-lg bg-white p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Pill className="h-3.5 w-3.5" />
                Management
              </div>
              <p className="text-sm text-slate-700">{interaction.management}</p>
            </div>

            {/* Citations */}
            {interaction.citations && interaction.citations.length > 0 && (
              <div className="rounded-lg bg-white p-3">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <FileText className="h-3.5 w-3.5" />
                  Clinical Evidence ({interaction.citations.length})
                </div>
                <div className="space-y-2">
                  {interaction.citations.slice(0, 3).map((citation, idx) => (
                    <a
                      key={citation.id || idx}
                      href={citation.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2 rounded-md bg-slate-50 p-2 text-xs hover:bg-blue-50 transition-colors"
                    >
                      <Database className="h-3.5 w-3.5 mt-0.5 text-blue-500 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-700 line-clamp-2">{citation.title}</p>
                        <p className="text-slate-500 mt-0.5">
                          {citation.source} &bull; {citation.publicationDate}
                          <Badge variant="outline" className="ml-2 text-[10px]">
                            {citation.evidenceLevel} evidence
                          </Badge>
                        </p>
                      </div>
                      <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                    </a>
                  ))}
                </div>
                {interaction.evidenceSummary && (
                  <p className="mt-2 text-xs text-slate-600 italic">{interaction.evidenceSummary}</p>
                )}
              </div>
            )}

            {/* Data Source */}
            {interaction.source && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Database className="h-3 w-3" />
                <span>Source: {interaction.source}</span>
              </div>
            )}

            {/* Evidence Level */}
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="bg-white text-xs">
                Evidence: {interaction.evidenceLevel}
              </Badge>
              {onExplainMore && (
                <Button variant="link" size="sm" onClick={onExplainMore}>
                  Ask AI for more details &rarr;
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

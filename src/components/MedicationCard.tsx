'use client'

import { Pill, Calendar, Clock, AlertTriangle, CheckCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Medication } from '@/types'
import { cn } from '@/lib/utils'

interface MedicationCardProps {
  medication: Medication
  hasInteraction?: boolean
  isNew?: boolean
  isStopped?: boolean
}

export function MedicationCard({
  medication,
  hasInteraction = false,
  isNew = false,
  isStopped = false
}: MedicationCardProps) {
  return (
    <Card className={cn(
      "group relative overflow-hidden hover:shadow-md transition-shadow",
      hasInteraction && "ring-2 ring-orange-500/50 bg-orange-50/30",
      isNew && "ring-2 ring-emerald-500/50 bg-emerald-50/30",
      isStopped && "opacity-60 bg-slate-100"
    )}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={cn(
              "flex h-12 w-12 items-center justify-center rounded-xl",
              hasInteraction ? "bg-orange-100 text-orange-600" :
              isNew ? "bg-emerald-100 text-emerald-600" :
              isStopped ? "bg-slate-200 text-slate-500" :
              "bg-blue-100 text-blue-600"
            )}>
              <Pill className="h-6 w-6" />
            </div>

            <div>
              <h3 className={cn(
                "font-semibold text-slate-900",
                isStopped && "line-through"
              )}>
                {medication.name}
              </h3>
              {medication.genericName && medication.genericName !== medication.name && (
                <p className="text-sm text-slate-500">({medication.genericName})</p>
              )}
              <p className="mt-1 text-sm font-medium text-slate-700">
                {medication.dosage} &bull; {medication.frequency}
              </p>
              <p className="text-sm text-slate-500 capitalize">{medication.route}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            {hasInteraction && (
              <Badge variant="major">
                <AlertTriangle className="mr-1 h-3 w-3" />
                Interaction
              </Badge>
            )}
            {isNew && (
              <Badge variant="success">
                <CheckCircle className="mr-1 h-3 w-3" />
                New
              </Badge>
            )}
            {isStopped && (
              <Badge variant="default">Discontinued</Badge>
            )}
            <Badge variant="outline" className="text-xs">
              {medication.source}
            </Badge>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>Started {new Date(medication.startDate).toLocaleDateString()}</span>
          </div>
          {medication.prescriber && (
            <div className="flex items-center gap-1">
              <span>Prescribed by {medication.prescriber}</span>
            </div>
          )}
        </div>

        {medication.instructions && (
          <p className="mt-3 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
            {medication.instructions}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

'use client'

import { motion } from 'framer-motion'
import { 
  Pill, 
  AlertTriangle, 
  CheckCircle,
  ArrowRight,
  ArrowDown,
  TrendingUp,
  Minus,
  Plus
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Medication, MedicationDiscrepancy } from '@/types'
import { cn } from '@/lib/utils'

interface ReconciliationTimelineProps {
  previousMeds: Medication[]
  dischargeMeds: Medication[]
  discrepancies: MedicationDiscrepancy[]
}

export function ReconciliationTimeline({
  previousMeds,
  dischargeMeds,
  discrepancies
}: ReconciliationTimelineProps) {
  // Group medications by their change status
  const unchanged: Medication[] = []
  const doseChanged: { med: Medication; prev: Medication }[] = []
  const newMeds: Medication[] = []
  const stoppedMeds: Medication[] = []
  
  for (const dischargeMed of dischargeMeds) {
    const prevMed = previousMeds.find(
      p => p.name.toLowerCase() === dischargeMed.name.toLowerCase()
    )
    
    if (!prevMed) {
      newMeds.push(dischargeMed)
    } else if (prevMed.dosage !== dischargeMed.dosage || prevMed.frequency !== dischargeMed.frequency) {
      doseChanged.push({ med: dischargeMed, prev: prevMed })
    } else {
      unchanged.push(dischargeMed)
    }
  }
  
  for (const prevMed of previousMeds) {
    const stillExists = dischargeMeds.some(
      d => d.name.toLowerCase() === prevMed.name.toLowerCase()
    )
    if (!stillExists) {
      stoppedMeds.push(prevMed)
    }
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowRight className="h-5 w-5 text-blue-500" />
          Medication Changes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* New Medications */}
          {newMeds.length > 0 && (
            <TimelineSection
              title="New Medications"
              icon={Plus}
              iconColor="text-emerald-500"
              bgColor="bg-emerald-50"
              borderColor="border-emerald-200"
            >
              {newMeds.map((med, idx) => (
                <TimelineItem
                  key={med.id}
                  index={idx}
                  name={med.name}
                  detail={`${med.dosage} ${med.frequency}`}
                  badge={<Badge variant="success">NEW</Badge>}
                />
              ))}
            </TimelineSection>
          )}
          
          {/* Dose Changes */}
          {doseChanged.length > 0 && (
            <TimelineSection
              title="Dose/Frequency Changes"
              icon={TrendingUp}
              iconColor="text-orange-500"
              bgColor="bg-orange-50"
              borderColor="border-orange-200"
            >
              {doseChanged.map(({ med, prev }, idx) => (
                <TimelineItem
                  key={med.id}
                  index={idx}
                  name={med.name}
                  detail={
                    <span className="flex items-center gap-2">
                      <span className="line-through text-slate-400">
                        {prev.dosage} {prev.frequency}
                      </span>
                      <ArrowRight className="h-3 w-3 text-orange-500" />
                      <span className="font-medium text-orange-700">
                        {med.dosage} {med.frequency}
                      </span>
                    </span>
                  }
                  badge={<Badge variant="moderate">CHANGED</Badge>}
                />
              ))}
            </TimelineSection>
          )}
          
          {/* Stopped Medications */}
          {stoppedMeds.length > 0 && (
            <TimelineSection
              title="Discontinued"
              icon={Minus}
              iconColor="text-red-500"
              bgColor="bg-red-50"
              borderColor="border-red-200"
            >
              {stoppedMeds.map((med, idx) => (
                <TimelineItem
                  key={med.id}
                  index={idx}
                  name={med.name}
                  detail={`Was: ${med.dosage} ${med.frequency}`}
                  badge={<Badge variant="major">STOPPED</Badge>}
                  strikethrough
                />
              ))}
            </TimelineSection>
          )}
          
          {/* Unchanged */}
          {unchanged.length > 0 && (
            <TimelineSection
              title="Continued Unchanged"
              icon={CheckCircle}
              iconColor="text-slate-400"
              bgColor="bg-slate-50"
              borderColor="border-slate-200"
              collapsed
            >
              {unchanged.map((med, idx) => (
                <TimelineItem
                  key={med.id}
                  index={idx}
                  name={med.name}
                  detail={`${med.dosage} ${med.frequency}`}
                />
              ))}
            </TimelineSection>
          )}
          
          {/* Summary */}
          <div className="pt-4 border-t flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-emerald-500" />
              <span>{newMeds.length} new</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-orange-500" />
              <span>{doseChanged.length} changed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500" />
              <span>{stoppedMeds.length} stopped</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-slate-400" />
              <span>{unchanged.length} unchanged</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function TimelineSection({
  title,
  icon: Icon,
  iconColor,
  bgColor,
  borderColor,
  collapsed = false,
  children
}: {
  title: string
  icon: React.ElementType
  iconColor: string
  bgColor: string
  borderColor: string
  collapsed?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={cn('rounded-lg border p-4', bgColor, borderColor)}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className={cn('h-4 w-4', iconColor)} />
        <h4 className="font-medium text-slate-700">{title}</h4>
      </div>
      <div className={cn('space-y-2', collapsed && 'opacity-75')}>
        {children}
      </div>
    </div>
  )
}

function TimelineItem({
  index,
  name,
  detail,
  badge,
  strikethrough = false
}: {
  index: number
  name: string
  detail: React.ReactNode
  badge?: React.ReactNode
  strikethrough?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between py-1.5 px-2 rounded-md bg-white/50"
    >
      <div>
        <span className={cn(
          'font-medium text-slate-900',
          strikethrough && 'line-through opacity-60'
        )}>
          {name}
        </span>
        <span className="text-sm text-slate-500 ml-2">{detail}</span>
      </div>
      {badge}
    </motion.div>
  )
}

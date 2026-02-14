'use client'

import { User, Calendar, MapPin, AlertTriangle, Heart, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { Patient } from '@/types'

interface PatientHeaderProps {
  patient: Patient
  dischargingHospital: string
  dischargeDate: string
  diagnoses: string[]
}

export function PatientHeader({
  patient,
  dischargingHospital,
  dischargeDate,
  diagnoses
}: PatientHeaderProps) {
  const age = calculateAge(patient.dateOfBirth)

  return (
    <Card className="overflow-hidden">
      {/* Solid header */}
      <div className="bg-slate-900 px-6 py-8">
        <div className="flex items-center gap-6">
          {/* Avatar */}
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-700">
            <User className="h-10 w-10 text-white" />
          </div>

          {/* Patient info */}
          <div className="text-white">
            <h1 className="text-3xl font-bold">{patient.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-slate-300">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {age} years old &bull; {patient.gender}
              </span>
              <span>&bull;</span>
              <span>MRN: {patient.mrn}</span>
            </div>
          </div>
        </div>
      </div>

      <CardContent className="p-6">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Discharge info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
              <MapPin className="h-4 w-4" />
              DISCHARGE FROM
            </div>
            <p className="font-medium text-slate-900">{dischargingHospital}</p>
            <p className="text-sm text-slate-500">
              {new Date(dischargeDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          {/* Allergies */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
              <AlertTriangle className="h-4 w-4" />
              ALLERGIES
            </div>
            <div className="flex flex-wrap gap-2">
              {patient.allergies.length > 0 ? (
                patient.allergies.map((allergy) => (
                  <Badge
                    key={allergy.id}
                    variant={allergy.severity === 'severe' ? 'critical' : 'major'}
                  >
                    {allergy.substance}
                  </Badge>
                ))
              ) : (
                <Badge variant="success">NKDA</Badge>
              )}
            </div>
          </div>

          {/* Active conditions */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
              <Heart className="h-4 w-4" />
              ACTIVE CONDITIONS
            </div>
            <div className="flex flex-wrap gap-2">
              {patient.conditions
                .filter(c => c.clinicalStatus === 'active')
                .slice(0, 4)
                .map((condition) => (
                  <Badge key={condition.id} variant="info">
                    {condition.display}
                  </Badge>
                ))}
              {patient.conditions.filter(c => c.clinicalStatus === 'active').length > 4 && (
                <Badge variant="outline">
                  +{patient.conditions.filter(c => c.clinicalStatus === 'active').length - 4} more
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Diagnoses */}
        <div className="mt-6 rounded-xl bg-slate-50 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-500">
            <FileText className="h-4 w-4" />
            DISCHARGE DIAGNOSES
          </div>
          <div className="flex flex-wrap gap-2">
            {diagnoses.map((diagnosis, idx) => (
              <span
                key={idx}
                className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm"
              >
                {diagnosis}
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function calculateAge(dateOfBirth: string): number {
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

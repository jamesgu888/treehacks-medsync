'use client'

import { X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface CriticalAlertProps {
  drug1: string
  drug2: string
  description: string
  isVisible: boolean
  onDismiss: () => void
  onViewDetails: () => void
}

export function CriticalAlertBanner({
  drug1,
  drug2,
  description,
  isVisible,
  onDismiss,
  onViewDetails
}: CriticalAlertProps) {
  if (!isVisible) return null

  return (
    <div className="border-l-2 border-red-600 bg-white pl-4 pr-3 py-3 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-gray-900">
          <span className="font-medium text-red-600">Critical:</span>{' '}
          {drug1} + {drug2} — {description}
        </p>
        <button
          onClick={onViewDetails}
          className="text-xs text-gray-500 hover:text-gray-700 mt-1"
        >
          View details
        </button>
      </div>
      <button onClick={onDismiss} className="p-1 text-gray-300 hover:text-gray-500 shrink-0">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

export function CriticalBadge({ className }: { className?: string }) {
  return (
    <span className={cn("text-xs font-medium text-red-600 uppercase", className)}>
      Critical
    </span>
  )
}

export function FullScreenCriticalAlert({
  drug1,
  drug2,
  description,
  isVisible,
  onDismiss
}: {
  drug1: string
  drug2: string
  description: string
  isVisible: boolean
  onDismiss: () => void
}) {
  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-md border border-gray-200 shadow-lg max-w-md mx-4 p-6">
        <p className="text-xs font-medium text-red-600 uppercase tracking-wide mb-2">Critical Interaction</p>
        <p className="text-lg font-semibold text-gray-900 mb-2">{drug1} + {drug2}</p>
        <p className="text-sm text-gray-600 mb-6">{description}</p>
        <button
          onClick={onDismiss}
          className="w-full py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded hover:bg-gray-50"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}

export function CriticalToast({
  message,
  isVisible,
  onDismiss
}: {
  message: string
  isVisible: boolean
  onDismiss: () => void
}) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onDismiss, 5000)
      return () => clearTimeout(timer)
    }
  }, [isVisible, onDismiss])

  if (!isVisible) return null

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 shadow-lg rounded-md text-sm">
        <span className="text-red-600 font-medium">Critical:</span>
        <span className="text-gray-700">{message}</span>
        <button onClick={onDismiss} className="p-1 text-gray-400 hover:text-gray-600">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

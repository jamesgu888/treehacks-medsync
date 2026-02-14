'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, CheckCircle, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AnalysisTimestampProps {
  timestamp?: Date
  className?: string
}

function getRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  
  if (diffSeconds < 30) return 'Just now'
  if (diffSeconds < 60) return `${diffSeconds} seconds ago`
  if (diffMinutes === 1) return '1 minute ago'
  if (diffMinutes < 60) return `${diffMinutes} minutes ago`
  if (diffHours === 1) return '1 hour ago'
  if (diffHours < 24) return `${diffHours} hours ago`
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })
}

function getFreshnessColor(date: Date): { bg: string; text: string; icon: string } {
  const now = new Date()
  const diffMinutes = (now.getTime() - date.getTime()) / 1000 / 60
  
  if (diffMinutes < 5) {
    return { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: 'text-emerald-500' }
  }
  if (diffMinutes < 30) {
    return { bg: 'bg-blue-50', text: 'text-blue-700', icon: 'text-blue-500' }
  }
  if (diffMinutes < 60) {
    return { bg: 'bg-amber-50', text: 'text-amber-700', icon: 'text-amber-500' }
  }
  return { bg: 'bg-slate-50', text: 'text-slate-600', icon: 'text-slate-400' }
}

export function AnalysisTimestamp({ timestamp, className }: AnalysisTimestampProps) {
  const [relativeTime, setRelativeTime] = useState<string>('')
  const [colors, setColors] = useState({ bg: 'bg-slate-50', text: 'text-slate-600', icon: 'text-slate-400' })
  
  useEffect(() => {
    if (!timestamp) return
    
    const update = () => {
      setRelativeTime(getRelativeTime(timestamp))
      setColors(getFreshnessColor(timestamp))
    }
    
    update()
    const interval = setInterval(update, 30000) // Update every 30 seconds
    
    return () => clearInterval(interval)
  }, [timestamp])
  
  if (!timestamp) {
    return (
      <div className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-lg text-sm text-slate-500",
        className
      )}>
        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        <span>Analyzing...</span>
      </div>
    )
  }
  
  const isFresh = (new Date().getTime() - timestamp.getTime()) < 5 * 60 * 1000 // < 5 minutes
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
        colors.bg,
        colors.text,
        className
      )}
    >
      {isFresh ? (
        <CheckCircle className={cn("w-3.5 h-3.5", colors.icon)} />
      ) : (
        <Clock className={cn("w-3.5 h-3.5", colors.icon)} />
      )}
      <span>{relativeTime}</span>
    </motion.div>
  )
}

// Compact version for inline use
export function AnalysisTimestampInline({ timestamp }: { timestamp?: Date }) {
  const [relativeTime, setRelativeTime] = useState<string>('')
  
  useEffect(() => {
    if (!timestamp) return
    
    const update = () => setRelativeTime(getRelativeTime(timestamp))
    update()
    const interval = setInterval(update, 30000)
    return () => clearInterval(interval)
  }, [timestamp])
  
  if (!timestamp) return null
  
  return (
    <span className="text-xs text-slate-400 flex items-center gap-1">
      <Clock className="w-3 h-3" />
      {relativeTime}
    </span>
  )
}

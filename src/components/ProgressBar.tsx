'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ProgressBarProps {
  progress: number // 0-100
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  color?: 'blue' | 'emerald' | 'amber' | 'red'
  animated?: boolean
  className?: string
}

export function ProgressBar({
  progress,
  showLabel = false,
  size = 'md',
  color = 'blue',
  animated = true,
  className
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress))
  
  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  }
  
  const colorClasses = {
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500'
  }
  
  const bgColorClasses = {
    blue: 'bg-blue-100',
    emerald: 'bg-emerald-100',
    amber: 'bg-amber-100',
    red: 'bg-red-100'
  }
  
  return (
    <div className={className}>
      <div 
        className={cn(
          'w-full rounded-full overflow-hidden',
          sizeClasses[size],
          bgColorClasses[color]
        )}
        role="progressbar"
        aria-valuenow={clampedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {animated ? (
          <motion.div
            className={cn('h-full rounded-full', colorClasses[color])}
            initial={{ width: 0 }}
            animate={{ width: `${clampedProgress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        ) : (
          <div
            className={cn('h-full rounded-full', colorClasses[color])}
            style={{ width: `${clampedProgress}%` }}
          />
        )}
      </div>
      
      {showLabel && (
        <p className="mt-1 text-xs text-slate-500 text-right">
          {clampedProgress.toFixed(0)}%
        </p>
      )}
    </div>
  )
}

// Indeterminate progress bar
export function IndeterminateProgress({
  size = 'md',
  color = 'blue',
  className
}: {
  size?: 'sm' | 'md' | 'lg'
  color?: 'blue' | 'emerald' | 'amber' | 'red'
  className?: string
}) {
  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  }
  
  const colorClasses = {
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500'
  }
  
  const bgColorClasses = {
    blue: 'bg-blue-100',
    emerald: 'bg-emerald-100',
    amber: 'bg-amber-100',
    red: 'bg-red-100'
  }
  
  return (
    <div 
      className={cn(
        'w-full rounded-full overflow-hidden',
        sizeClasses[size],
        bgColorClasses[color],
        className
      )}
    >
      <motion.div
        className={cn('h-full w-1/3 rounded-full', colorClasses[color])}
        animate={{
          x: ['0%', '200%', '0%']
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />
    </div>
  )
}

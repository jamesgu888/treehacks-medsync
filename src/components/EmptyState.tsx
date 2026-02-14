'use client'

import { motion } from 'framer-motion'
import { 
  Pill, 
  SearchX, 
  AlertCircle, 
  CheckCircle,
  FileQuestion,
  WifiOff,
  RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type EmptyStateType = 
  | 'no-medications'
  | 'no-interactions'
  | 'no-results'
  | 'error'
  | 'offline'
  | 'loading-failed'

interface EmptyStateProps {
  type: EmptyStateType
  title?: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

const stateConfigs: Record<EmptyStateType, {
  icon: React.ElementType
  defaultTitle: string
  defaultDescription: string
  iconColor: string
  iconBg: string
}> = {
  'no-medications': {
    icon: Pill,
    defaultTitle: 'No medications yet',
    defaultDescription: 'Add discharge and previous medications to begin reconciliation analysis.',
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-100'
  },
  'no-interactions': {
    icon: CheckCircle,
    defaultTitle: 'No interactions detected',
    defaultDescription: 'Great news! No significant drug interactions were found between the medications.',
    iconColor: 'text-emerald-500',
    iconBg: 'bg-emerald-100'
  },
  'no-results': {
    icon: SearchX,
    defaultTitle: 'No results found',
    defaultDescription: 'Try adjusting your search criteria or adding more medications.',
    iconColor: 'text-slate-500',
    iconBg: 'bg-slate-100'
  },
  'error': {
    icon: AlertCircle,
    defaultTitle: 'Something went wrong',
    defaultDescription: 'We encountered an error while processing your request. Please try again.',
    iconColor: 'text-red-500',
    iconBg: 'bg-red-100'
  },
  'offline': {
    icon: WifiOff,
    defaultTitle: 'You appear to be offline',
    defaultDescription: 'Check your internet connection and try again. Some features may still work offline.',
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-100'
  },
  'loading-failed': {
    icon: FileQuestion,
    defaultTitle: 'Failed to load data',
    defaultDescription: 'We couldn\'t load the requested data. This might be a temporary issue.',
    iconColor: 'text-orange-500',
    iconBg: 'bg-orange-100'
  }
}

export function EmptyState({
  type,
  title,
  description,
  action,
  className
}: EmptyStateProps) {
  const config = stateConfigs[type]
  const Icon = config.icon
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-col items-center justify-center py-12 px-6 text-center',
        className
      )}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className={cn(
          'flex h-16 w-16 items-center justify-center rounded-2xl mb-4',
          config.iconBg
        )}
      >
        <Icon className={cn('h-8 w-8', config.iconColor)} />
      </motion.div>
      
      <h3 className="text-lg font-semibold text-slate-900 mb-2">
        {title || config.defaultTitle}
      </h3>
      
      <p className="text-sm text-slate-500 max-w-sm mb-6">
        {description || config.defaultDescription}
      </p>
      
      {action && (
        <Button onClick={action.onClick} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          {action.label}
        </Button>
      )}
    </motion.div>
  )
}

// Quick helper for common empty states
export function NoInteractionsState() {
  return (
    <EmptyState
      type="no-interactions"
      title="All Clear! ✓"
      description="No significant drug-drug interactions were detected between the patient's medications. However, always review with clinical judgment."
    />
  )
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      type="error"
      action={{
        label: 'Try Again',
        onClick: onRetry
      }}
    />
  )
}

export function OfflineState() {
  return (
    <EmptyState
      type="offline"
      title="Working Offline"
      description="You're offline, but you can still use Quick Demo mode to see example results."
      action={{
        label: 'Try Quick Demo',
        onClick: () => {}
      }}
    />
  )
}

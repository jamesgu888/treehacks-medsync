'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, AlertCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RiskGaugeProps {
  score: number
  level: 'low' | 'medium' | 'high' | 'critical'
  className?: string
}

const levelConfig = {
  low: {
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500',
    gradientFrom: 'from-emerald-400',
    gradientTo: 'to-green-500',
    icon: CheckCircle,
    label: 'Low Risk',
    description: 'Minimal concerns identified',
  },
  medium: {
    color: 'text-amber-500',
    bgColor: 'bg-amber-500',
    gradientFrom: 'from-amber-400',
    gradientTo: 'to-yellow-500',
    icon: AlertCircle,
    label: 'Medium Risk',
    description: 'Some issues require attention',
  },
  high: {
    color: 'text-orange-500',
    bgColor: 'bg-orange-500',
    gradientFrom: 'from-orange-400',
    gradientTo: 'to-red-500',
    icon: AlertTriangle,
    label: 'High Risk',
    description: 'Significant concerns identified',
  },
  critical: {
    color: 'text-red-500',
    bgColor: 'bg-red-500',
    gradientFrom: 'from-red-500',
    gradientTo: 'to-rose-600',
    icon: XCircle,
    label: 'Critical Risk',
    description: 'Immediate review required',
  },
}

export function RiskGauge({ score, level, className }: RiskGaugeProps) {
  const config = levelConfig[level]
  const Icon = config.icon
  
  // Calculate the arc for the gauge
  const radius = 80
  const circumference = Math.PI * radius // Half circle
  const progress = (score / 100) * circumference
  
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative">
        {/* Background arc */}
        <svg width="200" height="120" viewBox="0 0 200 120" className="overflow-visible">
          {/* Background track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="16"
            strokeLinecap="round"
            className="text-slate-200"
          />
          
          {/* Animated progress arc */}
          <motion.path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#riskGradient)"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
          
          {/* Gradient definition */}
          <defs>
            <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" className={config.gradientFrom} stopColor="currentColor" />
              <stop offset="100%" className={config.gradientTo} stopColor="currentColor" />
            </linearGradient>
          </defs>
          
          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((tick, idx) => {
            const angle = (tick / 100) * 180 - 180
            const rad = (angle * Math.PI) / 180
            const x1 = 100 + (radius - 25) * Math.cos(rad)
            const y1 = 100 + (radius - 25) * Math.sin(rad)
            const x2 = 100 + (radius - 32) * Math.cos(rad)
            const y2 = 100 + (radius - 32) * Math.sin(rad)
            
            return (
              <g key={idx}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-slate-300"
                />
              </g>
            )
          })}
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
            className={cn("flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br shadow-lg", config.gradientFrom, config.gradientTo)}
          >
            <Icon className="h-8 w-8 text-white" />
          </motion.div>
        </div>
      </div>
      
      {/* Score display */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-2 text-center"
      >
        <div className="flex items-baseline justify-center gap-1">
          <span className={cn("text-5xl font-bold", config.color)}>{score}</span>
          <span className="text-xl text-slate-400">/100</span>
        </div>
        <p className={cn("mt-1 text-lg font-semibold", config.color)}>{config.label}</p>
        <p className="text-sm text-slate-500">{config.description}</p>
      </motion.div>
    </div>
  )
}

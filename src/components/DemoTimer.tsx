'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Play, Pause, RotateCcw, Timer, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DemoTimerProps {
  duration?: number // seconds
  onComplete?: () => void
  className?: string
}

export function DemoTimer({ duration = 180, onComplete, className }: DemoTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration)
  const [isRunning, setIsRunning] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const progress = ((duration - timeLeft) / duration) * 100
  
  // Warning states
  const isWarning = timeLeft <= 60 && timeLeft > 30
  const isCritical = timeLeft <= 30
  
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return
    
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setIsRunning(false)
          onComplete?.()
          return 0
        }
        return t - 1
      })
    }, 1000)
    
    return () => clearInterval(timer)
  }, [isRunning, onComplete])
  
  // 30 second warning bell
  useEffect(() => {
    if (timeLeft === 30 && isRunning) {
      // Play warning sound
      try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQ...')
        audio.volume = 0.3
        audio.play().catch(() => {})
      } catch {}
      
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200])
      }
    }
  }, [timeLeft, isRunning])
  
  const reset = useCallback(() => {
    setTimeLeft(duration)
    setIsRunning(false)
  }, [duration])
  
  const toggle = useCallback(() => {
    setIsRunning(r => !r)
  }, [])
  
  if (!isVisible) {
    return (
      <motion.button
        onClick={() => setIsVisible(true)}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm text-slate-600 transition",
          className
        )}
        whileHover={{ scale: 1.02 }}
      >
        <Timer className="w-4 h-4" />
        <span>Demo Timer</span>
      </motion.button>
    )
  }
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={cn(
          "flex items-center gap-4 px-4 py-2 rounded-xl border transition-all",
          isCritical ? "bg-red-50 border-red-200" :
          isWarning ? "bg-amber-50 border-amber-200" :
          "bg-white border-slate-200",
          className
        )}
      >
        {/* Timer display */}
        <motion.div
          className={cn(
            "font-mono text-2xl font-bold tabular-nums",
            isCritical ? "text-red-600" :
            isWarning ? "text-amber-600" :
            "text-slate-900"
          )}
          animate={isCritical && isRunning ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.5, repeat: isCritical ? Infinity : 0 }}
        >
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </motion.div>
        
        {/* Progress ring */}
        <div className="relative w-10 h-10">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="16"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="3"
            />
            <motion.circle
              cx="18"
              cy="18"
              r="16"
              fill="none"
              stroke={isCritical ? "#ef4444" : isWarning ? "#f59e0b" : "#3b82f6"}
              strokeWidth="3"
              strokeDasharray={100}
              strokeDashoffset={100 - progress}
              strokeLinecap="round"
            />
          </svg>
          {isCritical && isRunning && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <Bell className="w-4 h-4 text-red-600" />
            </motion.div>
          )}
        </div>
        
        {/* Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={toggle}
            className={cn(
              "p-2 rounded-lg transition",
              isRunning ? "bg-slate-200 hover:bg-slate-300" : "bg-blue-100 hover:bg-blue-200"
            )}
          >
            {isRunning ? (
              <Pause className="w-4 h-4 text-slate-700" />
            ) : (
              <Play className="w-4 h-4 text-blue-600" />
            )}
          </button>
          
          <button
            onClick={reset}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
          </button>
          
          <button
            onClick={() => setIsVisible(false)}
            className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-400 hover:text-slate-600"
          >
            ×
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

// Floating timer that stays in corner
export function FloatingDemoTimer({ duration = 180, className }: { duration?: number; className?: string }) {
  const [timeLeft, setTimeLeft] = useState(duration)
  const [isRunning, setIsRunning] = useState(false)
  const [isMinimized, setIsMinimized] = useState(true)
  
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const isCritical = timeLeft <= 30
  const isWarning = timeLeft <= 60 && timeLeft > 30
  
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return
    
    const timer = setInterval(() => {
      setTimeLeft(t => t > 0 ? t - 1 : 0)
    }, 1000)
    
    return () => clearInterval(timer)
  }, [isRunning])
  
  if (isMinimized) {
    return (
      <motion.button
        onClick={() => setIsMinimized(false)}
        className={cn(
          "fixed bottom-20 right-6 z-40 flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all",
          isCritical && isRunning ? "bg-red-500 text-white animate-pulse" :
          isWarning && isRunning ? "bg-amber-500 text-white" :
          "bg-slate-800 text-white",
          className
        )}
        whileHover={{ scale: 1.05 }}
      >
        <Clock className="w-4 h-4" />
        <span className="font-mono font-bold">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </span>
      </motion.button>
    )
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className={cn(
        "fixed bottom-20 right-6 z-40 p-4 rounded-2xl shadow-2xl border",
        isCritical ? "bg-red-50 border-red-200" :
        isWarning ? "bg-amber-50 border-amber-200" :
        "bg-white border-slate-200",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <div className="text-center">
          <motion.div
            className={cn(
              "text-4xl font-mono font-bold",
              isCritical ? "text-red-600" :
              isWarning ? "text-amber-600" :
              "text-slate-900"
            )}
            animate={isCritical && isRunning ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </motion.div>
          <p className="text-xs text-slate-500 mt-1">Demo Time</p>
        </div>
        
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setIsRunning(r => !r)}
            className={cn(
              "p-2 rounded-lg transition",
              isRunning ? "bg-slate-200" : "bg-blue-500 text-white"
            )}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={() => { setTimeLeft(duration); setIsRunning(false) }}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>
      
      <button
        onClick={() => setIsMinimized(true)}
        className="absolute -top-2 -right-2 w-6 h-6 bg-slate-200 hover:bg-slate-300 rounded-full flex items-center justify-center text-slate-500 transition"
      >
        ×
      </button>
    </motion.div>
  )
}

'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Brain, Pause, Play, SkipForward } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TypewriterTextProps {
  text: string
  speed?: number // ms per character
  delay?: number // initial delay before starting
  className?: string
  onComplete?: () => void
  showCursor?: boolean
  highlightKeywords?: string[]
}

export function TypewriterText({
  text,
  speed = 20,
  delay = 500,
  className,
  onComplete,
  showCursor = true,
  highlightKeywords = ['critical', 'major', 'warfarin', 'aspirin', 'bleeding', 'serotonin', 'urgent']
}: TypewriterTextProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [isComplete, setIsComplete] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const indexRef = useRef(0)
  
  useEffect(() => {
    const startTimeout = setTimeout(() => {
      setIsTyping(true)
      
      const typeInterval = setInterval(() => {
        if (indexRef.current < text.length) {
          setDisplayedText(text.slice(0, indexRef.current + 1))
          indexRef.current++
        } else {
          clearInterval(typeInterval)
          setIsComplete(true)
          setIsTyping(false)
          onComplete?.()
        }
      }, speed)
      
      return () => clearInterval(typeInterval)
    }, delay)
    
    return () => clearTimeout(startTimeout)
  }, [text, speed, delay, onComplete])
  
  // Highlight keywords in the displayed text
  const highlightText = (text: string) => {
    let result = text
    highlightKeywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword})`, 'gi')
      result = result.replace(regex, '<mark class="bg-yellow-200 text-yellow-900 px-0.5 rounded">$1</mark>')
    })
    return result
  }
  
  return (
    <div className={cn("relative", className)}>
      <span 
        dangerouslySetInnerHTML={{ __html: highlightText(displayedText) }}
      />
      {showCursor && !isComplete && (
        <motion.span
          className="inline-block w-0.5 h-5 bg-blue-500 ml-0.5 align-middle"
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
      )}
    </div>
  )
}

// Full AI response with typing animation
interface AIResponseTyperProps {
  summary: string
  findings: string[]
  recommendations: string[]
  className?: string
  autoStart?: boolean
  onComplete?: () => void
}

export function AIResponseTyper({
  summary,
  findings,
  recommendations,
  className,
  autoStart = true,
  onComplete
}: AIResponseTyperProps) {
  const [phase, setPhase] = useState<'idle' | 'summary' | 'findings' | 'recommendations' | 'complete'>('idle')
  const [currentFinding, setCurrentFinding] = useState(0)
  const [currentRec, setCurrentRec] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [showControls, setShowControls] = useState(false)
  
  useEffect(() => {
    if (autoStart) {
      setPhase('summary')
    }
  }, [autoStart])
  
  const handleSummaryComplete = () => {
    if (!isPaused) {
      setTimeout(() => setPhase('findings'), 300)
    }
  }
  
  const handleFindingComplete = () => {
    if (!isPaused) {
      if (currentFinding < findings.length - 1) {
        setTimeout(() => setCurrentFinding(f => f + 1), 200)
      } else {
        setTimeout(() => setPhase('recommendations'), 300)
      }
    }
  }
  
  const handleRecComplete = () => {
    if (!isPaused) {
      if (currentRec < recommendations.length - 1) {
        setTimeout(() => setCurrentRec(r => r + 1), 200)
      } else {
        setPhase('complete')
        onComplete?.()
      }
    }
  }
  
  const skipToEnd = () => {
    setPhase('complete')
    setCurrentFinding(findings.length - 1)
    setCurrentRec(recommendations.length - 1)
    onComplete?.()
  }
  
  return (
    <div 
      className={cn("relative", className)}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* AI Thinking indicator */}
      <AnimatePresence>
        {phase === 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-slate-500"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Brain className="w-5 h-5 text-purple-500" />
            </motion.div>
            <span>AI is analyzing...</span>
            <motion.span
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              ●●●
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Summary */}
      {(phase === 'summary' || phase === 'findings' || phase === 'recommendations' || phase === 'complete') && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-slate-700 mb-4 leading-relaxed">
            {phase === 'summary' ? (
              <TypewriterText 
                text={summary} 
                speed={15}
                delay={0}
                onComplete={handleSummaryComplete}
              />
            ) : (
              summary
            )}
          </p>
        </motion.div>
      )}
      
      {/* Findings */}
      {(phase === 'findings' || phase === 'recommendations' || phase === 'complete') && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <h3 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Key Findings
          </h3>
          <ul className="space-y-1 text-sm text-slate-600">
            {findings.map((finding, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: i <= currentFinding || phase === 'recommendations' || phase === 'complete' ? 1 : 0, x: 0 }}
                className="flex items-start gap-2"
              >
                <span className={cn(
                  "mt-0.5",
                  finding.includes('Critical') ? 'text-red-500' :
                  finding.includes('Major') ? 'text-orange-500' :
                  finding.includes('Metoprolol') ? 'text-yellow-500' :
                  'text-slate-400'
                )}>●</span>
                <span>
                  {phase === 'findings' && i === currentFinding ? (
                    <TypewriterText 
                      text={finding} 
                      speed={10}
                      delay={0}
                      onComplete={handleFindingComplete}
                      showCursor={true}
                    />
                  ) : (
                    i <= currentFinding || phase === 'recommendations' || phase === 'complete' ? finding : ''
                  )}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}
      
      {/* Recommendations */}
      {(phase === 'recommendations' || phase === 'complete') && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3 className="text-sm font-semibold text-slate-700 mb-2">Recommendations</h3>
          <ul className="space-y-1.5 text-sm text-slate-600">
            {recommendations.map((rec, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: i <= currentRec || phase === 'complete' ? 1 : 0, x: 0 }}
                className="flex items-start gap-2"
              >
                <span className="text-green-500 mt-0.5">✓</span>
                <span>
                  {phase === 'recommendations' && i === currentRec ? (
                    <TypewriterText 
                      text={rec} 
                      speed={10}
                      delay={0}
                      onComplete={handleRecComplete}
                      showCursor={true}
                    />
                  ) : (
                    i <= currentRec || phase === 'complete' ? rec : ''
                  )}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}
      
      {/* Controls */}
      <AnimatePresence>
        {showControls && phase !== 'complete' && phase !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-0 right-0 flex items-center gap-2"
          >
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              onClick={skipToEnd}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Complete indicator */}
      {phase === 'complete' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2 mt-4 text-green-600 text-sm"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ duration: 0.3 }}
          >
            ✓
          </motion.div>
          Analysis complete • Confidence: 89%
        </motion.div>
      )}
    </div>
  )
}

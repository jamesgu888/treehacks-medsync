'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pill, Info, Loader2, ExternalLink, FlaskConical } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface DrugInfo {
  name: string
  rxcui: string
  therapeuticClasses: string[]
  ingredients: string[]
}

interface DrugInfoPopoverProps {
  drugName: string
  children: React.ReactNode
  className?: string
}

export function DrugInfoPopover({ drugName, children, className }: DrugInfoPopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [drugInfo, setDrugInfo] = useState<DrugInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const fetchedRef = useRef(false)
  
  const fetchDrugInfo = async () => {
    if (fetchedRef.current || drugInfo) return
    
    setIsLoading(true)
    setError(null)
    fetchedRef.current = true
    
    try {
      const response = await fetch('/api/drugs/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drugName })
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch drug info')
      }
      
      const data = await response.json()
      if (data.success) {
        setDrugInfo(data.drug)
      } else {
        setError(data.error || 'Drug not found')
      }
    } catch (err) {
      setError('Unable to load drug information')
      fetchedRef.current = false
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true)
      fetchDrugInfo()
    }, 300)
  }
  
  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setIsOpen(false)
  }
  
  return (
    <div 
      className={cn("relative inline-block", className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 bottom-full mb-2 z-50 w-72 rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <Pill className="h-4 w-4" />
                <span className="font-semibold">{drugName}</span>
              </div>
            </div>
            
            {/* Content */}
            <div className="p-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
                </div>
              ) : error ? (
                <p className="text-sm text-slate-500">{error}</p>
              ) : drugInfo ? (
                <div className="space-y-3">
                  {/* RxCUI */}
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      RxNorm ID
                    </p>
                    <p className="text-sm font-mono text-slate-700">{drugInfo.rxcui}</p>
                  </div>
                  
                  {/* Therapeutic Classes */}
                  {drugInfo.therapeuticClasses.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                        Therapeutic Class
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {drugInfo.therapeuticClasses.slice(0, 3).map((cls, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {cls}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Ingredients */}
                  {drugInfo.ingredients.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                        <FlaskConical className="h-3 w-3 inline mr-1" />
                        Active Ingredients
                      </p>
                      <p className="text-sm text-slate-700">
                        {drugInfo.ingredients.slice(0, 2).join(', ')}
                        {drugInfo.ingredients.length > 2 && ` +${drugInfo.ingredients.length - 2} more`}
                      </p>
                    </div>
                  )}
                  
                  {/* Link to RxNav */}
                  <a
                    href={`https://mor.nlm.nih.gov/RxNav/search?searchBy=RXCUI&searchTerm=${drugInfo.rxcui}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View on NIH RxNav
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Info className="h-4 w-4" />
                  <span>Hover to load drug information</span>
                </div>
              )}
            </div>
            
            {/* Arrow */}
            <div className="absolute -bottom-2 left-6 w-4 h-4 bg-white border-r border-b border-slate-200 transform rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

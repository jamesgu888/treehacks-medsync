'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pill, Search, Loader2, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DrugAutocompleteProps {
  value: string
  onChange: (value: string) => void
  onSelect?: (drugName: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function DrugAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = 'Search for a drug...',
  className,
  disabled
}: DrugAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)
  
  // Debounced search
  const searchDrugs = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSuggestions([])
      return
    }
    
    setIsLoading(true)
    
    try {
      const response = await fetch(`/api/drugs/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      
      if (data.success) {
        setSuggestions(data.results)
        setIsOpen(data.results.length > 0)
      }
    } catch (error) {
      console.error('Drug search failed:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])
  
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    
    debounceRef.current = setTimeout(() => {
      searchDrugs(value)
    }, 300)
    
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [value, searchDrugs])
  
  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const handleSelect = (drugName: string) => {
    onChange(drugName)
    onSelect?.(drugName)
    setIsOpen(false)
    setSelectedIndex(-1)
  }
  
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!isOpen) return
    
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        )
        break
      case 'ArrowUp':
        event.preventDefault()
        setSelectedIndex(prev => prev > 0 ? prev - 1 : prev)
        break
      case 'Enter':
        event.preventDefault()
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          handleSelect(suggestions[selectedIndex])
        }
        break
      case 'Escape':
        setIsOpen(false)
        setSelectedIndex(-1)
        break
    }
  }
  
  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-10',
            'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
            'placeholder:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed'
          )}
          autoComplete="off"
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-autocomplete="list"
        />
        
        {/* Loading indicator */}
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-500 animate-spin" />
        )}
        
        {/* Clear button */}
        {value && !isLoading && (
          <button
            type="button"
            onClick={() => {
              onChange('')
              setSuggestions([])
              inputRef.current?.focus()
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      
      {/* Suggestions dropdown */}
      <AnimatePresence>
        {isOpen && suggestions.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 mt-1 w-full rounded-lg border border-slate-200 bg-white py-1 shadow-lg max-h-60 overflow-auto"
            role="listbox"
          >
            {suggestions.map((drug, index) => (
              <li
                key={drug}
                onClick={() => handleSelect(drug)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 cursor-pointer',
                  index === selectedIndex
                    ? 'bg-blue-50 text-blue-700'
                    : 'hover:bg-slate-50'
                )}
                role="option"
                aria-selected={index === selectedIndex}
              >
                <Pill className={cn(
                  'h-4 w-4',
                  index === selectedIndex ? 'text-blue-500' : 'text-slate-400'
                )} />
                <span className="text-sm">{drug}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      
      {/* No results */}
      <AnimatePresence>
        {isOpen && suggestions.length === 0 && value.length >= 2 && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 mt-1 w-full rounded-lg border border-slate-200 bg-white p-4 shadow-lg text-center"
          >
            <p className="text-sm text-slate-500">No drugs found matching "{value}"</p>
            <p className="text-xs text-slate-400 mt-1">Try a different spelling or drug name</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

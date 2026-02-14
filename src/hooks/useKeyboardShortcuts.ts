'use client'

import { useEffect, useCallback } from 'react'

interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  action: () => void
  description: string
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return
    }
    
    for (const shortcut of shortcuts) {
      const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : !event.ctrlKey && !event.metaKey
      const altMatch = shortcut.alt ? event.altKey : !event.altKey
      const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase()
      
      if (ctrlMatch && altMatch && shiftMatch && keyMatch) {
        event.preventDefault()
        shortcut.action()
        return
      }
    }
  }, [shortcuts])
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}

// Shortcut help modal data
export const KEYBOARD_SHORTCUTS = [
  { key: 'R', description: 'Run analysis' },
  { key: 'D', description: 'Quick demo' },
  { key: 'N', description: 'New patient' },
  { key: 'P', ctrl: true, description: 'Print report' },
  { key: 'Escape', description: 'Close modal / Reset' },
  { key: '1', description: 'Medications tab' },
  { key: '2', description: 'Interactions tab' },
  { key: '3', description: 'Labs tab' },
  { key: '4', description: 'Reasoning tab' },
  { key: '?', description: 'Show keyboard shortcuts' },
]

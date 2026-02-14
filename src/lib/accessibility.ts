/**
 * Accessibility utilities for MedSync AI
 */

/**
 * Generate screen reader friendly medication description
 */
export function describeMedication(med: {
  name: string
  dosage: string
  frequency: string
  route?: string
}): string {
  return `${med.name}, ${med.dosage}, ${med.frequency}${med.route ? `, ${med.route} route` : ''}`
}

/**
 * Generate screen reader friendly interaction description
 */
export function describeInteraction(interaction: {
  drug1: { name: string }
  drug2: { name: string }
  severity: string
  description: string
}): string {
  return `${interaction.severity} severity interaction between ${interaction.drug1.name} and ${interaction.drug2.name}. ${interaction.description}`
}

/**
 * Generate screen reader friendly risk description
 */
export function describeRisk(level: string, score: number): string {
  const levelDescriptions: Record<string, string> = {
    low: 'Low risk. Minimal concerns identified.',
    medium: 'Medium risk. Some issues require attention.',
    high: 'High risk. Significant concerns identified.',
    critical: 'Critical risk. Immediate review required.'
  }
  
  return `Risk assessment: ${level} risk with a score of ${score} out of 100. ${levelDescriptions[level] || ''}`
}

/**
 * Generate screen reader friendly lab result description
 */
export function describeLabResult(lab: {
  name: string
  value: number
  unit: string
  status: string
  referenceRange: { low: number; high: number }
}): string {
  const statusDescriptions: Record<string, string> = {
    'normal': 'within normal range',
    'low': 'below normal range',
    'high': 'above normal range',
    'critical-low': 'critically low',
    'critical-high': 'critically high'
  }
  
  return `${lab.name}: ${lab.value} ${lab.unit}, ${statusDescriptions[lab.status] || lab.status}. Normal range is ${lab.referenceRange.low} to ${lab.referenceRange.high}.`
}

/**
 * Announce a message to screen readers
 */
export function announce(message: string, priority: 'polite' | 'assertive' = 'polite') {
  const announcement = document.createElement('div')
  announcement.setAttribute('role', 'status')
  announcement.setAttribute('aria-live', priority)
  announcement.setAttribute('aria-atomic', 'true')
  announcement.className = 'sr-only'
  announcement.textContent = message
  
  document.body.appendChild(announcement)
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement)
  }, 1000)
}

/**
 * Focus trap for modal dialogs
 */
export function createFocusTrap(element: HTMLElement) {
  const focusableElements = element.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )
  
  const firstFocusable = focusableElements[0]
  const lastFocusable = focusableElements[focusableElements.length - 1]
  
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return
    
    if (e.shiftKey) {
      if (document.activeElement === firstFocusable) {
        e.preventDefault()
        lastFocusable?.focus()
      }
    } else {
      if (document.activeElement === lastFocusable) {
        e.preventDefault()
        firstFocusable?.focus()
      }
    }
  }
  
  element.addEventListener('keydown', handleKeyDown)
  firstFocusable?.focus()
  
  return () => {
    element.removeEventListener('keydown', handleKeyDown)
  }
}

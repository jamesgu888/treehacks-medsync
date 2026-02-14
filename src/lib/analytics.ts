/**
 * Analytics and metrics tracking for MedSync AI
 * Tracks usage patterns and performance metrics
 */

type EventName =
  | 'analysis_started'
  | 'analysis_completed'
  | 'analysis_failed'
  | 'interaction_found'
  | 'voice_input_used'
  | 'report_exported'
  | 'report_printed'
  | 'demo_mode_used'
  | 'new_patient_created'
  | 'drug_searched'

interface AnalyticsEvent {
  name: EventName
  properties?: Record<string, unknown>
  timestamp: number
}

interface AnalyticsSession {
  id: string
  startTime: number
  events: AnalyticsEvent[]
  metrics: {
    analysisCount: number
    interactionsFound: number
    averageRiskScore: number
    voiceInputUsed: boolean
    exportCount: number
  }
}

// In-memory session (would connect to analytics backend in production)
let currentSession: AnalyticsSession | null = null

/**
 * Initialize analytics session
 */
export function initAnalytics(): void {
  currentSession = {
    id: generateSessionId(),
    startTime: Date.now(),
    events: [],
    metrics: {
      analysisCount: 0,
      interactionsFound: 0,
      averageRiskScore: 0,
      voiceInputUsed: false,
      exportCount: 0
    }
  }
  
  // Log session start (would send to backend in production)
  console.log('[Analytics] Session started:', currentSession.id)
}

/**
 * Track an analytics event
 */
export function trackEvent(
  name: EventName,
  properties?: Record<string, unknown>
): void {
  if (!currentSession) {
    initAnalytics()
  }
  
  const event: AnalyticsEvent = {
    name,
    properties,
    timestamp: Date.now()
  }
  
  currentSession!.events.push(event)
  
  // Update metrics based on event
  switch (name) {
    case 'analysis_completed':
      currentSession!.metrics.analysisCount++
      if (properties?.riskScore) {
        const scores = currentSession!.events
          .filter(e => e.name === 'analysis_completed' && e.properties?.riskScore)
          .map(e => e.properties!.riskScore as number)
        currentSession!.metrics.averageRiskScore = 
          scores.reduce((a, b) => a + b, 0) / scores.length
      }
      break
    case 'interaction_found':
      currentSession!.metrics.interactionsFound++
      break
    case 'voice_input_used':
      currentSession!.metrics.voiceInputUsed = true
      break
    case 'report_exported':
    case 'report_printed':
      currentSession!.metrics.exportCount++
      break
  }
  
  // Log event (would send to backend in production)
  console.log('[Analytics] Event:', name, properties)
}

/**
 * Track page view
 */
export function trackPageView(page: string): void {
  trackEvent('analysis_started', { page })
}

/**
 * Track analysis completion
 */
export function trackAnalysisComplete(result: {
  riskScore: number
  riskLevel: string
  interactionCount: number
  medicationCount: number
  processingTimeMs: number
}): void {
  trackEvent('analysis_completed', result)
  
  // Track individual interactions
  for (let i = 0; i < result.interactionCount; i++) {
    trackEvent('interaction_found')
  }
}

/**
 * Track voice input usage
 */
export function trackVoiceInput(success: boolean, text?: string): void {
  trackEvent('voice_input_used', { success, textLength: text?.length })
}

/**
 * Track report export
 */
export function trackExport(format: 'pdf' | 'json' | 'print'): void {
  if (format === 'print') {
    trackEvent('report_printed')
  } else {
    trackEvent('report_exported', { format })
  }
}

/**
 * Get session metrics
 */
export function getSessionMetrics(): AnalyticsSession['metrics'] | null {
  return currentSession?.metrics || null
}

/**
 * Get full session data
 */
export function getSessionData(): AnalyticsSession | null {
  return currentSession
}

/**
 * End session and get summary
 */
export function endSession(): {
  duration: number
  eventCount: number
  metrics: AnalyticsSession['metrics']
} | null {
  if (!currentSession) return null
  
  const summary = {
    duration: Date.now() - currentSession.startTime,
    eventCount: currentSession.events.length,
    metrics: currentSession.metrics
  }
  
  console.log('[Analytics] Session ended:', summary)
  
  currentSession = null
  return summary
}

// Helper functions

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

/**
 * Performance timing utilities
 */
export function startTimer(): () => number {
  const start = performance.now()
  return () => Math.round(performance.now() - start)
}

/**
 * Track component render time (for debugging)
 */
export function trackRenderTime(componentName: string, timeMs: number): void {
  if (timeMs > 100) {
    console.warn(`[Performance] Slow render: ${componentName} took ${timeMs}ms`)
  }
}

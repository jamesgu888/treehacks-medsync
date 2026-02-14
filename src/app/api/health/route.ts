import { NextResponse } from 'next/server'
import { getRxCui } from '@/lib/rxnav'

/**
 * GET /api/health
 * Health check endpoint that verifies API connectivity
 */
export async function GET() {
  const startTime = Date.now()
  const checks: Record<string, { status: 'ok' | 'error'; latency?: number; error?: string }> = {}
  
  // Check RxNav API
  try {
    const rxnavStart = Date.now()
    const result = await getRxCui('aspirin')
    checks.rxnav = {
      status: result ? 'ok' : 'error',
      latency: Date.now() - rxnavStart,
      error: result ? undefined : 'Unable to fetch drug data'
    }
  } catch (error) {
    checks.rxnav = {
      status: 'error',
      error: error instanceof Error ? error.message : 'RxNav API unavailable'
    }
  }
  
  // Check Anthropic API key presence
  checks.claude = {
    status: process.env.ANTHROPIC_API_KEY ? 'ok' : 'error',
    error: process.env.ANTHROPIC_API_KEY ? undefined : 'ANTHROPIC_API_KEY not configured'
  }
  
  // Check OpenEvidence API key (optional)
  checks.openevidence = {
    status: process.env.OPENEVIDENCE_API_KEY ? 'ok' : 'error',
    error: process.env.OPENEVIDENCE_API_KEY 
      ? undefined 
      : 'OPENEVIDENCE_API_KEY not configured (using PubMed fallback)'
  }
  
  const allHealthy = Object.values(checks).every(c => c.status === 'ok')
  const criticalHealthy = checks.rxnav.status === 'ok' && checks.claude.status === 'ok'
  
  return NextResponse.json({
    status: criticalHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    totalLatency: Date.now() - startTime,
    checks,
    version: '1.0.0',
    environment: process.env.NODE_ENV
  }, {
    status: criticalHealthy ? 200 : 503
  })
}

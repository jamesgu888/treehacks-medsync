import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function calculateRiskScore(interactions: number, severity: string[]): number {
  const severityWeights: Record<string, number> = {
    'critical': 40,
    'major': 25,
    'moderate': 15,
    'minor': 5
  }
  
  const baseScore = interactions * 10
  const severityScore = severity.reduce((acc, s) => acc + (severityWeights[s.toLowerCase()] || 0), 0)
  
  return Math.min(100, baseScore + severityScore)
}

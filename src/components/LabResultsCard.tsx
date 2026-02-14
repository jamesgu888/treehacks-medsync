'use client'

import type { LabResult } from '@/types'
import { cn } from '@/lib/utils'

interface LabResultsCardProps {
  results: LabResult[]
  className?: string
}

export function LabResultsCard({ results, className }: LabResultsCardProps) {
  const abnormalCount = results.filter(r => r.status !== 'normal').length

  return (
    <div className={cn("", className)}>
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-900">Lab Results</h3>
        <span className="text-xs text-gray-400">
          {results.length} results{abnormalCount > 0 ? ` · ${abnormalCount} abnormal` : ''}
        </span>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
            <th className="pb-2 font-medium">Test</th>
            <th className="pb-2 font-medium">Value</th>
            <th className="pb-2 font-medium">Reference</th>
            <th className="pb-2 font-medium text-right">Status</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.id} className="border-b border-gray-50 last:border-0">
              <td className="py-2 text-gray-900">{result.name}</td>
              <td className="py-2 font-mono text-gray-900">
                {result.value} <span className="text-gray-400 font-normal text-xs">{result.unit}</span>
              </td>
              <td className="py-2 text-gray-400 font-mono text-xs">
                {result.referenceRange.low}–{result.referenceRange.high}
              </td>
              <td className="py-2 text-right">
                {result.status !== 'normal' && (
                  <span className={cn(
                    "text-xs uppercase",
                    result.status.includes('critical') ? "text-red-600 font-medium" : "text-gray-500"
                  )}>
                    {result.status.replace('-', ' ')}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {abnormalCount > 0 && (
        <p className="text-xs text-gray-500 mt-3 border-t border-gray-100 pt-3">
          {abnormalCount} value(s) outside reference range. Consider medication dose adjustments.
        </p>
      )}
    </div>
  )
}

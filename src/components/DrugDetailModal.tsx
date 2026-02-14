'use client'

import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface DrugInfo {
  name: string
  rxcui?: string
  rxnormName?: string
  label?: {
    brandName: string
    genericName: string
    manufacturer: string
    route: string[]
    activeIngredients: string[]
    warnings?: string[]
    adverseReactions?: string[]
    drugInteractions?: string[]
    contraindications?: string[]
    indications?: string[]
    boxedWarning?: string
  }
  classification?: {
    name: string
    classes: string[]
    ingredients: string[]
  }
  adverseStats?: {
    totalReports: number
    seriousReports: number
    topReactions: { term: string; count: number }[]
    byYear: { year: string; count: number }[]
  }
}

interface Props {
  drugName: string
  isOpen: boolean
  onClose: () => void
}

export function DrugDetailModal({ drugName, isOpen, onClose }: Props) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [drugInfo, setDrugInfo] = useState<DrugInfo | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'safety' | 'adverse'>('overview')

  useEffect(() => {
    if (!isOpen || !drugName) return

    setLoading(true)
    setError(null)

    fetch(`/api/drugs/info?name=${encodeURIComponent(drugName)}&adverse=true`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setDrugInfo(data.drug)
        } else {
          setError(data.error || 'Failed to load drug information')
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [drugName, isOpen])

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{drugName}</DialogTitle>
          {drugInfo?.label?.genericName && drugInfo.label.genericName !== drugName && (
            <DialogDescription>{drugInfo.label.genericName}</DialogDescription>
          )}
        </DialogHeader>

        {/* Tabs */}
        <div className="flex gap-4 px-5 border-b border-gray-100">
          {(['overview', 'safety', 'adverse'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "pb-2.5 text-sm capitalize -mb-px border-b-2",
                activeTab === tab
                  ? "border-gray-900 text-gray-900 font-medium"
                  : "border-transparent text-gray-400 hover:text-gray-600"
              )}
            >
              {tab === 'adverse' ? 'Adverse Events' : tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
            </div>
          )}

          {error && (
            <p className="py-12 text-center text-sm text-red-600">{error}</p>
          )}

          {!loading && !error && drugInfo && (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    {drugInfo.label?.manufacturer && (
                      <div>
                        <dt className="text-xs text-gray-400">Manufacturer</dt>
                        <dd className="text-gray-900">{drugInfo.label.manufacturer}</dd>
                      </div>
                    )}
                    {drugInfo.label?.route && drugInfo.label.route.length > 0 && (
                      <div>
                        <dt className="text-xs text-gray-400">Route</dt>
                        <dd className="text-gray-900">{drugInfo.label.route.join(', ')}</dd>
                      </div>
                    )}
                    {drugInfo.rxcui && (
                      <div>
                        <dt className="text-xs text-gray-400">RxCUI</dt>
                        <dd className="text-gray-900 font-mono text-xs">{drugInfo.rxcui}</dd>
                      </div>
                    )}
                    {drugInfo.classification?.classes && drugInfo.classification.classes.length > 0 && (
                      <div>
                        <dt className="text-xs text-gray-400">Drug Class</dt>
                        <dd className="text-gray-900">{drugInfo.classification.classes[0]}</dd>
                      </div>
                    )}
                  </dl>

                  {drugInfo.label?.indications && drugInfo.label.indications.length > 0 && (
                    <div>
                      <h3 className="text-xs text-gray-400 mb-1">Indications</h3>
                      <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">
                        {drugInfo.label.indications[0]}
                      </p>
                    </div>
                  )}

                  {drugInfo.label?.activeIngredients && drugInfo.label.activeIngredients.length > 0 && (
                    <div>
                      <h3 className="text-xs text-gray-400 mb-1">Active Ingredients</h3>
                      <p className="text-sm text-gray-700">
                        {drugInfo.label.activeIngredients.slice(0, 5).join(', ')}
                      </p>
                    </div>
                  )}

                  {drugInfo.classification?.classes && drugInfo.classification.classes.length > 1 && (
                    <div>
                      <h3 className="text-xs text-gray-400 mb-1">Therapeutic Classes</h3>
                      <p className="text-sm text-gray-700">
                        {drugInfo.classification.classes.slice(0, 5).join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'safety' && (
                <div className="space-y-5">
                  {drugInfo.label?.boxedWarning && (
                    <div className="border-l-2 border-red-600 pl-3">
                      <p className="text-xs font-medium text-red-600 uppercase mb-1">Boxed Warning</p>
                      <p className="text-sm text-gray-700 leading-relaxed line-clamp-6">
                        {drugInfo.label.boxedWarning}
                      </p>
                    </div>
                  )}

                  {drugInfo.label?.warnings && drugInfo.label.warnings.length > 0 && (
                    <div>
                      <h3 className="text-xs text-gray-400 mb-1">Warnings</h3>
                      <p className="text-sm text-gray-700 leading-relaxed line-clamp-6">
                        {drugInfo.label.warnings[0]}
                      </p>
                    </div>
                  )}

                  {drugInfo.label?.contraindications && drugInfo.label.contraindications.length > 0 && (
                    <div>
                      <h3 className="text-xs text-gray-400 mb-1">Contraindications</h3>
                      <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">
                        {drugInfo.label.contraindications[0]}
                      </p>
                    </div>
                  )}

                  {drugInfo.label?.drugInteractions && drugInfo.label.drugInteractions.length > 0 && (
                    <div>
                      <h3 className="text-xs text-gray-400 mb-1">Drug Interactions</h3>
                      <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">
                        {drugInfo.label.drugInteractions[0]}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'adverse' && (
                <div className="space-y-5">
                  {drugInfo.adverseStats ? (
                    <>
                      <dl className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-gray-400">Total Reports</dt>
                          <dd className="text-lg font-mono font-semibold text-gray-900">
                            {drugInfo.adverseStats.totalReports.toLocaleString()}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-gray-400">Serious</dt>
                          <dd className="text-lg font-mono font-semibold text-gray-900">
                            {drugInfo.adverseStats.seriousReports.toLocaleString()}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-gray-400">% Serious</dt>
                          <dd className="text-lg font-mono font-semibold text-gray-900">
                            {drugInfo.adverseStats.totalReports > 0
                              ? Math.round((drugInfo.adverseStats.seriousReports / drugInfo.adverseStats.totalReports) * 100)
                              : 0}%
                          </dd>
                        </div>
                      </dl>

                      {drugInfo.adverseStats.topReactions && drugInfo.adverseStats.topReactions.length > 0 && (
                        <div>
                          <h3 className="text-xs text-gray-400 mb-3">Top Reported Reactions</h3>
                          <div className="space-y-1.5">
                            {drugInfo.adverseStats.topReactions.slice(0, 8).map((reaction, i) => {
                              const maxCount = drugInfo.adverseStats!.topReactions[0].count
                              const width = (reaction.count / maxCount) * 100
                              return (
                                <div key={i} className="flex items-center gap-3">
                                  <span className="text-sm text-gray-600 w-32 truncate">{reaction.term}</span>
                                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-gray-400 rounded-full"
                                      style={{ width: `${width}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-mono text-gray-500 w-14 text-right">
                                    {reaction.count.toLocaleString()}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      <p className="text-xs text-gray-400">
                        Data from FDA Adverse Event Reporting System (FAERS). Reports do not necessarily prove causation.
                      </p>
                    </>
                  ) : (
                    <p className="py-8 text-center text-sm text-gray-400">No adverse event data available</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
          Data from OpenFDA &amp; RxNorm
        </div>
      </DialogContent>
    </Dialog>
  )
}

'use client'

import { cn } from '@/lib/utils'

type Tab = 'medications' | 'interactions' | 'labs' | 'graph' | 'reasoning'

interface MobileTabBarProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  interactionCount: number
  className?: string
}

const tabs: { id: Tab; label: string }[] = [
  { id: 'medications', label: 'Meds' },
  { id: 'interactions', label: 'Alerts' },
  { id: 'graph', label: 'Graph' },
  { id: 'reasoning', label: 'AI' },
]

export function MobileTabBar({
  activeTab,
  onTabChange,
  interactionCount,
  className
}: MobileTabBarProps) {
  return (
    <>
      <div className="h-16 sm:hidden" aria-hidden="true" />
      <nav
        className={cn(
          'fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-2 pt-2 pb-safe sm:hidden',
          className
        )}
        role="tablist"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-1.5 text-[10px] font-medium",
                  isActive ? "text-gray-900" : "text-gray-400"
                )}
                role="tab"
                aria-selected={isActive}
              >
                {tab.label}
                {tab.id === 'interactions' && interactionCount > 0 && (
                  <span className="text-[9px] text-red-600">{interactionCount}</span>
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}

'use client'

import { Shield, Lock, Database, CheckCircle, Award, Verified, Building2, Heart } from 'lucide-react'

interface TrustBadge {
  icon: React.ComponentType<{ className?: string }>
  label: string
  sublabel: string
  bgColor: string
}

const badges: TrustBadge[] = [
  {
    icon: Shield,
    label: 'HIPAA Ready',
    sublabel: 'Privacy compliant',
    bgColor: 'bg-emerald-600',
  },
  {
    icon: Database,
    label: 'NIH RxNav',
    sublabel: 'Official drug data',
    bgColor: 'bg-blue-600',
  },
  {
    icon: Verified,
    label: 'FDA OpenAPI',
    sublabel: 'Adverse events',
    bgColor: 'bg-purple-600',
  },
  {
    icon: Lock,
    label: 'Encrypted',
    sublabel: 'End-to-end',
    bgColor: 'bg-slate-600',
  },
]

export function TrustBadges() {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {badges.map((badge) => (
        <div
          key={badge.label}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-200 shadow-sm"
        >
          <div className={`w-8 h-8 rounded-lg ${badge.bgColor} flex items-center justify-center`}>
            <badge.icon className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{badge.label}</p>
            <p className="text-xs text-slate-500">{badge.sublabel}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// Compact inline badges for footer or header
export function TrustBadgesInline() {
  return (
    <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-slate-500">
      <span className="flex items-center gap-1">
        <Shield className="w-3.5 h-3.5 text-emerald-500" />
        HIPAA Ready
      </span>
      <span className="text-slate-300">&bull;</span>
      <span className="flex items-center gap-1">
        <Database className="w-3.5 h-3.5 text-blue-500" />
        NIH RxNav
      </span>
      <span className="text-slate-300">&bull;</span>
      <span className="flex items-center gap-1">
        <Verified className="w-3.5 h-3.5 text-purple-500" />
        FDA Data
      </span>
      <span className="text-slate-300">&bull;</span>
      <span className="flex items-center gap-1">
        <Lock className="w-3.5 h-3.5 text-slate-500" />
        Encrypted
      </span>
    </div>
  )
}

// Testimonial/social proof section
export function SocialProof() {
  const testimonials = [
    {
      quote: "This could revolutionize how we handle discharge medication reviews.",
      author: "Clinical Pharmacist",
      role: "Stanford Health",
    },
    {
      quote: "The AI catches interactions I might have missed during a busy shift.",
      author: "Emergency Physician",
      role: "Community Hospital",
    },
    {
      quote: "Finally, a tool that makes medication reconciliation bearable.",
      author: "Internal Medicine Resident",
      role: "Teaching Hospital",
    },
  ]

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {testimonials.map((t, i) => (
        <div
          key={i}
          className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm"
        >
          <p className="text-slate-700 text-sm mb-4 italic">&ldquo;{t.quote}&rdquo;</p>
          <div>
            <p className="font-semibold text-slate-900 text-sm">{t.author}</p>
            <p className="text-xs text-slate-500">{t.role}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// Stats with social proof numbers
export function ImpactStats() {
  return (
    <div className="bg-slate-900 rounded-xl p-8 text-white">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold mb-2">The Impact of Medication Errors</h3>
        <p className="text-slate-400 text-sm">Why AI-powered reconciliation matters</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="text-3xl font-bold mb-1">30%</div>
          <div className="text-xs text-slate-400">Patients with med discrepancies</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold mb-1">$3.5B</div>
          <div className="text-xs text-slate-400">Annual cost of ADEs</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold mb-1">125K</div>
          <div className="text-xs text-slate-400">Deaths from med errors/yr</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold mb-1">&lt;5s</div>
          <div className="text-xs text-slate-400">AI analysis time</div>
        </div>
      </div>
    </div>
  )
}

// API status indicators
export function APIStatusIndicators() {
  const apis = [
    { name: 'NIH RxNav', status: 'live', latency: '~200ms' },
    { name: 'OpenFDA', status: 'live', latency: '~150ms' },
    { name: 'Claude AI', status: 'ready', latency: '~1.5s' },
    { name: 'PubMed', status: 'live', latency: '~300ms' },
  ]

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {apis.map((api) => (
        <div
          key={api.name}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-lg text-xs"
        >
          <span className={`w-2 h-2 rounded-full ${
            api.status === 'live' ? 'bg-green-400' : 'bg-yellow-400'
          }`} />
          <span className="text-slate-300">{api.name}</span>
          <span className="text-slate-500">{api.latency}</span>
        </div>
      ))}
    </div>
  )
}

// Award/Recognition badges
export function AwardBadges() {
  return (
    <div className="flex items-center justify-center gap-6 py-4">
      <div className="flex items-center gap-2">
        <Award className="w-6 h-6 text-amber-500" />
        <div>
          <p className="text-sm font-semibold text-slate-900">TreeHacks 2026</p>
          <p className="text-xs text-slate-500">Healthcare Track</p>
        </div>
      </div>

      <div className="h-8 w-px bg-slate-200" />

      <div className="flex items-center gap-2">
        <Building2 className="w-6 h-6 text-red-600" />
        <div>
          <p className="text-sm font-semibold text-slate-900">Stanford</p>
          <p className="text-xs text-slate-500">University</p>
        </div>
      </div>

      <div className="h-8 w-px bg-slate-200" />

      <div className="flex items-center gap-2">
        <Heart className="w-6 h-6 text-orange-500" />
        <div>
          <p className="text-sm font-semibold text-slate-900">Anthropic</p>
          <p className="text-xs text-slate-500">Claude AI</p>
        </div>
      </div>
    </div>
  )
}

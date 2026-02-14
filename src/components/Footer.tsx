'use client'

import { Activity, Github, Heart, ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Branding */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">MedSync AI</h3>
                <p className="text-xs text-slate-500">TreeHacks 2026</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              AI-powered post-discharge medication reconciliation to reduce adverse drug events and improve patient safety.
            </p>
          </div>
          
          {/* Data Sources */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Powered By</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Badge variant="info" className="text-xs">Claude AI</Badge>
                Clinical Analysis
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">NIH RxNav</Badge>
                Drug Interactions
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">PubMed</Badge>
                Clinical Evidence
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">FDA OpenFDA</Badge>
                Adverse Events
              </li>
            </ul>
          </div>
          
          {/* Prizes */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">TreeHacks Tracks</h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Healthcare</Badge>
              <Badge variant="info">AI/ML</Badge>
              <Badge variant="moderate">OpenEvidence</Badge>
              <Badge variant="outline">Zingage Voice AI</Badge>
              <Badge variant="outline">Anthropic</Badge>
            </div>
          </div>
        </div>
        
        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500 flex items-center gap-1">
            Built with <Heart className="h-4 w-4 text-red-500" /> at TreeHacks 2026
          </p>
          
          <div className="flex items-center gap-4">
            <a
              href="https://rxnav.nlm.nih.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
            >
              RxNav API <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </div>
        </div>
        
        {/* Disclaimer */}
        <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
          <p className="text-xs text-amber-800">
            <strong>⚠️ Disclaimer:</strong> This is a hackathon project for demonstration purposes. 
            It is not FDA approved and should not be used for clinical decision making. 
            Always consult with a qualified healthcare professional.
          </p>
        </div>
      </div>
    </footer>
  )
}

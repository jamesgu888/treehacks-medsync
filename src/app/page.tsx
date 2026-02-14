'use client'

import Link from 'next/link'
import { ArrowRight, Activity } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 sticky top-0 z-50 bg-white">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-900">MedSync</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/auth/login" className="text-sm text-gray-500 hover:text-gray-900">
              Sign in
            </Link>
            <Link
              href="/app"
              className="text-sm bg-gray-900 text-white px-4 py-1.5 rounded-md hover:bg-gray-800"
            >
              Try Demo
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-24 pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 leading-[1.1] tracking-tight mb-6">
            AI-powered medication reconciliation
          </h1>
          <p className="text-lg text-gray-500 mb-8 max-w-2xl leading-relaxed">
            Analyze drug interactions and clinical risks in seconds using real FDA data.
            Catch dangerous combinations before patient discharge.
          </p>
          <Link
            href="/app"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-blue-700"
          >
            Launch Demo
            <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 mt-12 text-sm text-gray-400">
            <span><strong className="text-gray-900">100K+</strong> interactions</span>
            <span><strong className="text-gray-900">Real-time</strong> FDA data</span>
            <span><strong className="text-gray-900">&lt;5s</strong> analysis</span>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-16 px-6 border-t border-gray-100">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-8">Capabilities</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Drug Interactions</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Real-time checking via RxNav with severity-coded alerts and management recommendations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">PubMed Evidence</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Published research citations automatically retrieved for each detected interaction.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Knowledge Graph</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Interactive 2D/3D visualization of drug relationships, pathways, and clinical effects.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">OpenFDA Integration</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Real-time FDA adverse event data with reported reactions, warnings, and boxed alerts.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">AI Clinical Reasoning</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Claude-powered analysis with clinical significance and evidence-based recommendations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">PDF Reports</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Professional reconciliation reports with risk scores and findings for clinical documentation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Built With */}
      <section className="py-10 px-6 border-t border-gray-100">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-4">Built with</h2>
          <p className="text-sm text-gray-500">
            Next.js · React · Claude AI · NIH RxNav · OpenFDA · FHIR R4 · Force Graph 3D
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-gray-950">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs text-gray-500 mb-4">TreeHacks 2026 · Stanford University</p>
          <h2 className="text-3xl font-bold text-white mb-4">
            Making medication reconciliation safer with AI
          </h2>
          <p className="text-gray-400 mb-8">
            Exploring how AI, knowledge graphs, and open healthcare data can prevent adverse drug events during care transitions.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 bg-white text-gray-900 px-5 py-2.5 rounded-md text-sm font-medium hover:bg-gray-100"
            >
              Try the Demo
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white"
            >
              Source Code
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 bg-gray-950 border-t border-gray-800">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs text-gray-600">
            Hackathon project for educational purposes. Not intended for clinical use without professional validation.
          </p>
        </div>
      </footer>
    </div>
  )
}

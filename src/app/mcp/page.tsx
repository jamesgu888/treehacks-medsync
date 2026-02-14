'use client'

import { useState, useEffect } from 'react'
import { 
  Server, 
  Cpu, 
  Database, 
  Beaker, 
  Network,
  Play,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Code,
  Zap,
  ArrowRight,
  Layers
} from 'lucide-react'

interface MCPTool {
  name: string
  description: string
  inputSchema: {
    type: string
    properties: Record<string, { type: string; description: string; enum?: string[] }>
    required?: string[]
  }
}

interface MCPServer {
  name: string
  description: string
  version: string
  toolCount: number
  tools: MCPTool[]
}

export default function MCPDemoPage() {
  const [servers, setServers] = useState<MCPServer[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTool, setSelectedTool] = useState<MCPTool | null>(null)
  const [toolParams, setToolParams] = useState<Record<string, string>>({})
  const [executing, setExecuting] = useState(false)
  const [result, setResult] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    fetch('/api/mcp')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setServers(data.servers)
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])
  
  const executeTool = async () => {
    if (!selectedTool) return
    
    setExecuting(true)
    setError(null)
    setResult(null)
    
    try {
      const res = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: selectedTool.name,
          params: toolParams,
        }),
      })
      
      const data = await res.json()
      
      if (data.success) {
        setResult(data.result)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError(String(err))
    } finally {
      setExecuting(false)
    }
  }
  
  const getServerIcon = (name: string) => {
    if (name.includes('ehr')) return <Database className="w-6 h-6" />
    if (name.includes('graph')) return <Network className="w-6 h-6" />
    if (name.includes('lab')) return <Beaker className="w-6 h-6" />
    return <Server className="w-6 h-6" />
  }
  
  const getServerColor = (name: string) => {
    if (name.includes('ehr')) return 'from-blue-500 to-blue-600'
    if (name.includes('graph')) return 'from-purple-500 to-purple-600'
    if (name.includes('lab')) return 'from-green-500 to-green-600'
    return 'from-gray-500 to-gray-600'
  }
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading MCP Servers...</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-bold text-gray-900">MCP Server Architecture</h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden xs:block">Model Context Protocol for Clinical Decision Support</p>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* Architecture Diagram */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-8 mb-6 sm:mb-8 overflow-x-auto">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-6 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-gray-600" />
            System Architecture
          </h2>
          
          {/* Mobile: Vertical layout */}
          <div className="flex md:hidden flex-col items-center gap-4 py-4">
            {/* Claude */}
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-2 shadow-lg">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <p className="font-semibold text-gray-900 text-sm">Claude AI</p>
              <p className="text-xs text-gray-500">Clinical Reasoning</p>
            </div>
            
            <ArrowRight className="w-6 h-6 text-gray-300 rotate-90" />
            
            {/* MCP Hub */}
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center mx-auto mb-2 shadow-lg">
                <Layers className="w-8 h-8 text-white" />
              </div>
              <p className="font-semibold text-gray-900 text-sm">MCP Hub</p>
              <p className="text-xs text-gray-500">Tool Orchestration</p>
            </div>
            
            <ArrowRight className="w-6 h-6 text-gray-300 rotate-90" />
            
            {/* Servers */}
            <div className="flex gap-3 flex-wrap justify-center">
              {servers.map(server => (
                <div key={server.name} className="text-center">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getServerColor(server.name)} flex items-center justify-center mx-auto mb-1 shadow-md`}>
                    {getServerIcon(server.name)}
                  </div>
                  <p className="text-xs font-medium text-gray-900">{server.name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
                  <p className="text-[10px] text-gray-500">{server.toolCount} tools</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* Desktop: Horizontal layout */}
          <div className="hidden md:flex items-center justify-center gap-8 py-8">
            {/* Claude */}
            <div className="text-center">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-3 shadow-lg hover:scale-105 transition-transform">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <p className="font-semibold text-gray-900">Claude AI</p>
              <p className="text-xs text-gray-500">Clinical Reasoning</p>
            </div>
            
            <ArrowRight className="w-8 h-8 text-gray-300" />
            
            {/* MCP Hub */}
            <div className="text-center">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center mx-auto mb-3 shadow-lg hover:scale-105 transition-transform">
                <Layers className="w-10 h-10 text-white" />
              </div>
              <p className="font-semibold text-gray-900">MCP Hub</p>
              <p className="text-xs text-gray-500">Tool Orchestration</p>
            </div>
            
            <ArrowRight className="w-8 h-8 text-gray-300" />
            
            {/* Servers */}
            <div className="flex gap-4">
              {servers.map(server => (
                <div key={server.name} className="text-center">
                  <div className={`w-20 h-20 rounded-xl bg-gradient-to-br ${getServerColor(server.name)} flex items-center justify-center mx-auto mb-2 shadow-md hover:scale-105 transition-transform`}>
                    {getServerIcon(server.name)}
                  </div>
                  <p className="text-sm font-medium text-gray-900">{server.name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
                  <p className="text-xs text-gray-500">{server.toolCount} tools</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Server Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {servers.map(server => (
            <div key={server.name} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className={`px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r ${getServerColor(server.name)} text-white`}>
                <div className="flex items-center gap-3">
                  {getServerIcon(server.name)}
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base">{server.name}</h3>
                    <p className="text-xs sm:text-sm opacity-80">v{server.version}</p>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-6">
                <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">{server.description}</p>
                <div className="space-y-2">
                  {server.tools.map(tool => (
                    <button
                      key={tool.name}
                      onClick={() => {
                        setSelectedTool(tool)
                        setToolParams({})
                        setResult(null)
                        setError(null)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs sm:text-sm flex items-center justify-between transition ${
                        selectedTool?.name === tool.name
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <span className="font-mono truncate">{tool.name}</span>
                      <ChevronRight className="w-4 h-4 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Tool Executor */}
        {selectedTool && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2 flex-wrap">
                <Code className="w-5 h-5 text-gray-600" />
                <span className="hidden sm:inline">Tool Executor:</span>
                <span className="font-mono text-blue-600 text-sm sm:text-base">{selectedTool.name}</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">{selectedTool.description}</p>
            </div>
            
            <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {/* Input */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Parameters</h4>
                <div className="space-y-3 sm:space-y-4">
                  {Object.entries(selectedTool.inputSchema.properties).map(([key, prop]) => (
                    <div key={key}>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                        {key}
                        {selectedTool.inputSchema.required?.includes(key) && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </label>
                      {prop.enum ? (
                        <select
                          value={toolParams[key] || ''}
                          onChange={(e) => setToolParams({ ...toolParams, [key]: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        >
                          <option value="">Select...</option>
                          {prop.enum.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={toolParams[key] || ''}
                          onChange={(e) => setToolParams({ ...toolParams, [key]: e.target.value })}
                          placeholder={prop.description}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        />
                      )}
                      <p className="text-[10px] sm:text-xs text-gray-400 mt-1">{prop.description}</p>
                    </div>
                  ))}
                </div>
                
                <button
                  onClick={executeTool}
                  disabled={executing}
                  className="mt-4 sm:mt-6 w-full flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {executing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Execute Tool
                    </>
                  )}
                </button>
              </div>
              
              {/* Output */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Result</h4>
                
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 text-red-700 text-xs sm:text-sm flex items-start gap-2 sm:gap-3">
                    <AlertCircle className="w-4 sm:w-5 h-4 sm:h-5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                
                {result && (
                  <div className="bg-gray-900 rounded-lg p-3 sm:p-4 overflow-auto max-h-64 sm:max-h-96">
                    <div className="flex items-center gap-2 text-green-400 text-xs sm:text-sm mb-2 sm:mb-3">
                      <CheckCircle className="w-4 h-4" />
                      Success
                    </div>
                    <pre className="text-gray-300 text-xs sm:text-sm font-mono whitespace-pre-wrap break-all">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                )}
                
                {!error && !result && (
                  <div className="bg-gray-50 rounded-lg p-6 sm:p-8 text-center text-gray-400">
                    <Code className="w-6 sm:w-8 h-6 sm:h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs sm:text-sm">Execute a tool to see results</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Info */}
        <div className="mt-6 sm:mt-8 bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-4 sm:p-8 border border-purple-100">
          <h3 className="font-semibold text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">What is MCP?</h3>
          <p className="text-gray-600 mb-3 sm:mb-4 text-xs sm:text-sm leading-relaxed">
            The Model Context Protocol (MCP) is an open standard for connecting AI models to external tools and data sources.
            MedSync uses MCP to give Claude AI structured access to:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white rounded-xl p-3 sm:p-4 border border-gray-200 hover:shadow-md transition-shadow">
              <Database className="w-5 sm:w-6 h-5 sm:h-6 text-blue-600 mb-2" />
              <p className="font-medium text-gray-900 text-sm">EHR Integration</p>
              <p className="text-xs sm:text-sm text-gray-500">Access patient records via FHIR-compatible APIs</p>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 border border-gray-200 hover:shadow-md transition-shadow">
              <Network className="w-5 sm:w-6 h-5 sm:h-6 text-purple-600 mb-2" />
              <p className="font-medium text-gray-900 text-sm">Knowledge Graph</p>
              <p className="text-xs sm:text-sm text-gray-500">Query drug interactions and metabolic pathways</p>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 border border-gray-200 hover:shadow-md transition-shadow">
              <Beaker className="w-5 sm:w-6 h-5 sm:h-6 text-green-600 mb-2" />
              <p className="font-medium text-gray-900 text-sm">Lab Normalization</p>
              <p className="text-xs sm:text-sm text-gray-500">Normalize and interpret laboratory results</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

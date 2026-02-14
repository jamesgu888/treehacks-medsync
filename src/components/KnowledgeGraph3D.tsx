// @ts-nocheck - Force graph library has complex typing issues
'use client'

import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { Loader2, RotateCcw, Play, Pause, Search, X } from 'lucide-react'
import type { KnowledgeGraph as KGType, GraphNode, GraphEdge } from '@/lib/graph'

const ForceGraph3D = dynamic(() => import('react-force-graph-3d'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
    </div>
  )
})

interface MedDetail {
  dose: string
  freq?: string
}

interface Props {
  medications: string[]
  medicationDetails?: Record<string, MedDetail>
  patientName?: string
  onNodeClick?: (node: GraphNode) => void
  height?: number
}

interface Node3D extends GraphNode {
  x?: number
  y?: number
  z?: number
  val?: number
}

interface Link3D {
  source: string | Node3D
  target: string | Node3D
  color: string
  width: number
  label?: string
  severity?: string
  linkType: string
}

type ViewMode = 'medications' | 'conditions'

function NodeDetailPanel({ node, medicationDetails, graph, onClose }: {
  node: any
  medicationDetails: Record<string, MedDetail>
  graph: KGType | null
  onClose: () => void
}) {
  if (!node) return null

  const details = medicationDetails[node.label?.toLowerCase()]
  let warning = ''
  if (graph && node.type === 'drug') {
    const nameLower = node.label.toLowerCase()
    const critEdges = graph.edges.filter(e =>
      e.severity === 'critical' && e.type === 'interacts_with' &&
      (e.source.includes(nameLower) || e.target.includes(nameLower))
    )
    if (critEdges.length > 0) {
      const others = critEdges.map(e => {
        const src = e.source.replace('drug-', '')
        const tgt = e.target.replace('drug-', '')
        return src.toLowerCase() === nameLower ? tgt : src
      })
      warning = `Critical interaction with ${others.map(d => d.charAt(0).toUpperCase() + d.slice(1)).join(', ')}`
    }
  }

  return (
    <div className="absolute top-3 left-3 bg-white border border-gray-200 rounded-lg px-3 py-2.5 shadow-sm max-w-xs z-10">
      <button onClick={onClose} className="absolute top-2 right-2 text-gray-300 hover:text-gray-500">
        <X className="w-3.5 h-3.5" />
      </button>
      <div className="pr-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: node.color }} />
          <span className="font-semibold text-gray-900 text-sm">{node.label}</span>
          <span className="text-[10px] text-gray-400 capitalize bg-gray-100 px-1.5 py-0.5 rounded">{node.type}</span>
        </div>
        {details?.dose && (
          <p className="text-xs text-gray-600">
            Dose: <span className="font-mono font-medium">{details.dose}</span>
            {details.freq && <span className="text-gray-400 ml-1">({details.freq})</span>}
          </p>
        )}
        {warning && (
          <p className="text-xs text-red-600 font-medium mt-1 flex items-center gap-1">
            <span>{'\u26A0'}</span> {warning}
          </p>
        )}
      </div>
    </div>
  )
}

export function KnowledgeGraph3D({
  medications,
  medicationDetails = {},
  onNodeClick,
  height = 600,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<any>(null)
  const [graph, setGraph] = useState<KGType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedNode, setSelectedNode] = useState<any>(null)
  const [isRotating, setIsRotating] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('medications')
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightNodes, setHighlightNodes] = useState<Set<string>>(new Set())
  const [highlightLinks, setHighlightLinks] = useState<Set<string>>(new Set())

  const getWidth = () => containerRef.current?.clientWidth || 600

  useEffect(() => {
    if (medications.length === 0) return
    setLoading(true)
    setError(null)
    fetch(`/api/graph?medications=${medications.join(',')}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setGraph(data.graph)
        else setError(data.error)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [medications])

  const graphData = useMemo(() => {
    if (!graph) return { nodes: [], links: [] }

    // Fresh objects every time so force simulation doesn't retain stale positions
    let nodes: any[] = graph.nodes.map(n => ({
      id: n.id,
      type: n.type,
      label: n.label,
      color:
        n.type === 'drug' ? '#22c55e' :
        n.type === 'condition' ? '#fb923c' :
        n.type === 'effect' ? '#d97706' :
        '#9ca3af',
      val:
        n.type === 'drug' ? 18 :
        n.type === 'condition' ? 10 :
        8,
    }))

    let links: any[] = graph.edges.map(e => ({
      source: e.source,
      target: e.target,
      color:
        e.severity === 'critical' ? '#ef4444' :
        e.severity === 'major' ? '#f97316' :
        e.severity === 'moderate' ? '#eab308' :
        e.type === 'treats' ? '#fb923c' :
        '#94a3b8',
      width:
        e.severity === 'critical' ? 5 :
        e.severity === 'major' ? 3 :
        e.severity === 'moderate' ? 2 :
        1,
      label: e.label,
      severity: e.severity,
      linkType: e.type,
    }))

    // Filter based on view mode
    if (viewMode === 'medications') {
      nodes = nodes.filter(n => n.type === 'drug')
    } else if (viewMode === 'conditions') {
      nodes = nodes.filter(n => n.type === 'drug' || n.type === 'condition')
    }

    const keepIds = new Set(nodes.map(n => n.id))
    links = links.filter(l => {
      const sid = typeof l.source === 'string' ? l.source : l.source?.id
      const tid = typeof l.target === 'string' ? l.target : l.target?.id
      return keepIds.has(sid) && keepIds.has(tid)
    })

    return { nodes, links }
  }, [graph, viewMode])

  // Reset camera when view changes
  useEffect(() => {
    const fg = graphRef.current
    if (!fg) return
    const timer = setTimeout(() => fg.zoomToFit(600, 50), 500)
    return () => clearTimeout(timer)
  }, [viewMode])

  const handleNodeClick = useCallback((node: Node3D) => {
    if (graphRef.current && node.x !== undefined && node.y !== undefined && node.z !== undefined) {
      graphRef.current.cameraPosition(
        { x: node.x + 120, y: node.y + 80, z: node.z + 120 },
        { x: node.x, y: node.y, z: node.z },
        1200
      )
    }
    setSelectedNode(node)
    if (onNodeClick) onNodeClick(node)
  }, [onNodeClick])

  const handleNodeHover = useCallback((node: Node3D | null) => {
    if (node) {
      const newHighlightNodes = new Set<string>()
      const newHighlightLinks = new Set<string>()
      newHighlightNodes.add(node.id)

      for (const link of graphData.links) {
        const sourceId = typeof link.source === 'string' ? link.source : (link.source as Node3D).id
        const targetId = typeof link.target === 'string' ? link.target : (link.target as Node3D).id
        if (sourceId === node.id || targetId === node.id) {
          newHighlightNodes.add(sourceId)
          newHighlightNodes.add(targetId)
          newHighlightLinks.add(`${sourceId}-${targetId}`)
        }
      }
      setHighlightNodes(newHighlightNodes)
      setHighlightLinks(newHighlightLinks)
    } else {
      setHighlightNodes(new Set())
      setHighlightLinks(new Set())
    }
  }, [graphData.links])

  const handleSearch = useCallback((query: string) => {
    if (!query.trim()) return
    const q = query.toLowerCase()
    const node = graphData.nodes.find((n: any) => n.label.toLowerCase().includes(q))
    if (node && graphRef.current && node.x !== undefined) {
      graphRef.current.cameraPosition(
        { x: node.x + 120, y: node.y + 80, z: node.z + 120 },
        { x: node.x, y: node.y, z: node.z },
        1200
      )
      setSelectedNode(node)
    }
  }, [graphData.nodes])

  const handleReset = () => {
    if (graphRef.current) graphRef.current.zoomToFit(600)
    setSelectedNode(null)
  }

  const graphHeight = height - 44

  return (
    <div className="w-full" ref={containerRef}>
      {loading ? (
        <div className="w-full flex items-center justify-center" style={{ height }}>
          <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
        </div>
      ) : error ? (
        <div className="w-full flex items-center justify-center text-sm text-red-600" style={{ height }}>
          {error}
        </div>
      ) : (!graph || graph.nodes.length === 0) ? (
        <div className="w-full flex items-center justify-center text-sm text-gray-400" style={{ height }}>
          No data
        </div>
      ) : (<>
        {/* Toolbar */}
        <div className="px-3 py-2 border-b border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 bg-gray-100 rounded-md p-0.5 text-[11px]">
            {([
              ['medications', 'Medications'],
              ['conditions', '+ Conditions'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-2.5 py-1 rounded transition-colors ${
                  viewMode === mode
                    ? 'bg-white text-gray-900 font-medium shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-300" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                placeholder="Find..."
                className="pl-6 pr-2 py-1 text-[11px] border border-gray-200 rounded focus:border-blue-400 focus:outline-none w-24 bg-white"
              />
            </div>
            <button
              onClick={() => setIsRotating(prev => !prev)}
              className="p-1 hover:bg-gray-100 rounded text-gray-400"
              title={isRotating ? 'Stop rotation' : 'Start rotation'}
            >
              {isRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button onClick={handleReset} className="p-1 hover:bg-gray-100 rounded text-gray-400" title="Reset view">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Graph */}
        <div className="relative" style={{ height: graphHeight, background: '#fafbfc' }}>
          <ForceGraph3D
            ref={graphRef}
            graphData={graphData}
            width={getWidth()}
            height={graphHeight}
            backgroundColor="#fafbfc"
            nodeLabel={(node: Node3D) => `${node.label} (${node.type})`}
            nodeColor={(node: Node3D) =>
              highlightNodes.size > 0
                ? highlightNodes.has(node.id) ? node.color : '#d1d5db'
                : node.color
            }
            nodeOpacity={0.9}
            nodeRelSize={6}
            nodeVal={(node: Node3D) => node.val || 10}
            linkColor={(link: Link3D) => {
              const sourceId = typeof link.source === 'string' ? link.source : (link.source as Node3D).id
              const targetId = typeof link.target === 'string' ? link.target : (link.target as Node3D).id
              const linkId = `${sourceId}-${targetId}`
              return highlightLinks.size > 0
                ? highlightLinks.has(linkId) ? link.color : '#e5e7eb'
                : link.color
            }}
            linkWidth={(link: Link3D) => link.width}
            linkOpacity={0.85}
            linkDirectionalParticles={(link: Link3D) => link.severity === 'critical' ? 5 : 2}
            linkDirectionalParticleWidth={(link: Link3D) => link.severity === 'critical' ? 4 : link.width * 0.5}
            linkDirectionalParticleSpeed={0.006}
            linkDirectionalParticleColor={(link: Link3D) => link.severity === 'critical' ? '#ef4444' : link.color}
            onNodeClick={handleNodeClick}
            onNodeHover={handleNodeHover}
            enableNodeDrag={true}
            enableNavigationControls={true}
            showNavInfo={false}
            controlType="orbit"
            autoRotate={isRotating}
            autoRotateSpeed={0.6}
          />

          {/* Node detail panel */}
          {selectedNode && (
            <NodeDetailPanel
              node={selectedNode}
              medicationDetails={medicationDetails}
              graph={graph}
              onClose={() => setSelectedNode(null)}
            />
          )}

          {/* Legend */}
          <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm border border-gray-200 rounded px-2.5 py-2 text-[10px] text-gray-500 space-y-1 pointer-events-none">
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-[3px] bg-red-600 rounded-full" />
              <span className="text-red-700 font-medium">Critical</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <span>Medication</span>
            </div>
            {viewMode === 'conditions' && (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
                <span>Condition</span>
              </div>
            )}
          </div>

          {/* Hint */}
          <div className="absolute bottom-2 right-2.5 text-[9px] text-gray-400 pointer-events-none">
            Drag to rotate. Scroll to zoom. Click node for details.
          </div>
        </div>
      </>)}
    </div>
  )
}

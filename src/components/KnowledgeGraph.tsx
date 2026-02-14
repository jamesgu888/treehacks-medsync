// @ts-nocheck - Force graph library has complex typing issues
'use client'

import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { Loader2, ZoomIn, ZoomOut, RotateCcw, Search } from 'lucide-react'
import type { KnowledgeGraph as KGType, GraphNode, GraphEdge } from '@/lib/graph'

const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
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

type ViewMode = 'medications' | 'conditions'

export function KnowledgeGraph({
  medications,
  medicationDetails = {},
  onNodeClick,
  height = 500,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<any>(null)
  const [graph, setGraph] = useState<KGType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hoveredNode, setHoveredNode] = useState<any>(null)
  const hoveredNodeRef = useRef<any>(null)
  const connectedNodesRef = useRef<Set<string>>(new Set())
  const connectedLinksRef = useRef<Set<string>>(new Set())
  const graphDataRef = useRef<any>({ nodes: [], links: [] })
  const masterNodesRef = useRef<Map<string, any>>(new Map())
  const masterLinksRef = useRef<Map<string, any>>(new Map())
  const [viewMode, setViewMode] = useState<ViewMode>('medications')
  const [searchQuery, setSearchQuery] = useState('')
  const [dpr, setDpr] = useState(1)

  // Get device pixel ratio on mount
  useEffect(() => {
    setDpr(window.devicePixelRatio || 1)
  }, [])

  // Fetch graph data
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

  // Simple width: read from container on every render
  const getWidth = () => containerRef.current?.clientWidth || 600

  // Build + filter graph data. Master maps keep stable object refs across view switches.
  const graphData = useMemo(() => {
    if (!graph) return { nodes: [], links: [] }

    // Populate master maps (only creates new objects for unseen IDs)
    console.log('[KnowledgeGraph] graphData rebuild', { viewMode, graphNodes: graph.nodes.length, graphEdges: graph.edges.length })
    const nodeMap = masterNodesRef.current
    for (const n of graph.nodes) {
      if (!nodeMap.has(n.id)) {
        nodeMap.set(n.id, {
          id: n.id,
          type: n.type,
          label: n.label,
          color:
            n.type === 'drug' ? '#16a34a' :
            n.type === 'enzyme' ? '#6366f1' :
            n.type === 'condition' ? '#ea580c' :
            n.type === 'effect' ? '#d97706' :
            '#9ca3af',
          size:
            n.type === 'drug' ? 5 :
            n.type === 'enzyme' ? 3 :
            n.type === 'condition' ? 4 :
            2.5,
        })
      }
    }

    const linkMap = masterLinksRef.current
    for (const e of graph.edges) {
      const key = `${e.source}__${e.target}`
      if (!linkMap.has(key)) {
        linkMap.set(key, {
          source: e.source,
          target: e.target,
          color:
            e.severity === 'critical' ? '#dc2626' :
            e.severity === 'major' ? '#ea580c' :
            e.severity === 'moderate' ? '#ca8a04' :
            e.type === 'treats' ? '#ea580c' :
            '#d1d5db',
          width:
            e.severity === 'critical' ? 3.5 :
            e.severity === 'major' ? 2 :
            e.severity === 'moderate' ? 1.2 :
            e.type === 'treats' ? 1 :
            0.6,
          label: e.label,
          severity: e.severity,
          linkType: e.type,
        })
      }
    }

    // Filter by view mode (same object refs = stable positions)
    const allNodes = Array.from(nodeMap.values())
    const allLinks = Array.from(linkMap.values())

    let nodes: any[]
    if (viewMode === 'medications') {
      nodes = allNodes.filter(n => n.type === 'drug')
    } else {
      nodes = allNodes.filter(n => n.type === 'drug' || n.type === 'condition')
    }

    const keepIds = new Set(nodes.map(n => n.id))
    const links = allLinks.filter(l => {
      const sid = typeof l.source === 'object' ? l.source?.id : l.source
      const tid = typeof l.target === 'object' ? l.target?.id : l.target
      return keepIds.has(sid) && keepIds.has(tid)
    })

    console.log('[KnowledgeGraph] filtered result', {
      viewMode,
      nodes: nodes.length,
      links: links.length,
      nodeIds: nodes.map(n => n.id),
      drugPositions: nodes.filter(n => n.type === 'drug').map(n => ({ id: n.id, x: n.x, y: n.y })),
      linkSample: links.slice(0, 3).map(l => ({
        source: typeof l.source === 'object' ? l.source?.id : l.source,
        target: typeof l.target === 'object' ? l.target?.id : l.target,
        severity: l.severity,
      })),
    })

    return { nodes, links }
  }, [graph, viewMode])

  useEffect(() => { graphDataRef.current = graphData }, [graphData])

  // Force configuration — same params for all views so drug positions stay stable
  useEffect(() => {
    const fg = graphRef.current
    if (!fg) return
    console.log('[KnowledgeGraph] force config effect', { fg: !!fg, viewMode, nodeCount: graphData.nodes.length })
    const timer = setTimeout(() => {
      try {
        fg.d3Force('charge')?.strength(-300)
        fg.d3Force('link')?.distance((link: any) =>
          link.linkType === 'treats' ? 35 : 55
        )
      } catch {}
      setTimeout(() => {
        fg.zoomToFit?.(400, 60)
        console.log('[KnowledgeGraph] zoomToFit called')
      }, 400)
    }, 100)
    return () => clearTimeout(timer)
  }, [graphData])

  // Hover
  const handleNodeHover = useCallback((node: any) => {
    hoveredNodeRef.current = node
    if (node) {
      const connected = new Set<string>([node.id])
      const linkSet = new Set<string>()
      for (const link of graphDataRef.current.links) {
        const sid = typeof link.source === 'object' ? link.source?.id : link.source
        const tid = typeof link.target === 'object' ? link.target?.id : link.target
        if (sid === node.id || tid === node.id) {
          connected.add(sid)
          connected.add(tid)
          linkSet.add(`${sid}__${tid}`)
        }
      }
      connectedNodesRef.current = connected
      connectedLinksRef.current = linkSet
    } else {
      connectedNodesRef.current = new Set()
      connectedLinksRef.current = new Set()
    }
    setHoveredNode(node || null)
  }, [])

  const handleNodeClick = useCallback((node: any) => {
    if (onNodeClick && node) onNodeClick(node)
  }, [onNodeClick])

  const handleSearch = useCallback((query: string) => {
    if (!query.trim()) return
    const q = query.toLowerCase()
    const node = graphDataRef.current.nodes.find((n: any) =>
      n.label.toLowerCase().includes(q)
    )
    if (node && graphRef.current && node.x !== undefined) {
      graphRef.current.centerAt(node.x, node.y, 800)
      graphRef.current.zoom(2.5, 800)
    }
  }, [])

  const handleZoomIn = () => graphRef.current?.zoom(graphRef.current.zoom() * 1.4, 300)
  const handleZoomOut = () => graphRef.current?.zoom(graphRef.current.zoom() / 1.4, 300)
  const handleReset = () => graphRef.current?.zoomToFit(400, 60)

  // Canvas node rendering
  const nodeCanvasObject = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const n = node
    const t = Date.now() / 1000
    const isHovering = hoveredNodeRef.current !== null
    const isConnected = !isHovering || connectedNodesRef.current.has(n.id)
    const alpha = isConnected ? 1.0 : 0.1

    // Critical edge glow (drawn once from first node so it's behind everything)
    const firstNode = graphDataRef.current.nodes[0]
    if (firstNode && n.id === firstNode.id) {
      for (const link of graphDataRef.current.links) {
        if (link.severity !== 'critical') continue
        const src = typeof link.source === 'object' ? link.source : null
        const tgt = typeof link.target === 'object' ? link.target : null
        if (!src?.x || !tgt?.x) continue

        const pulse = 0.5 + 0.5 * Math.sin(t * 3.5)

        ctx.save()
        ctx.globalAlpha = 0.08 + 0.12 * pulse
        ctx.strokeStyle = '#dc2626'
        ctx.lineWidth = (14 + 10 * pulse) / globalScale
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(src.x, src.y)
        ctx.lineTo(tgt.x, tgt.y)
        ctx.stroke()
        ctx.restore()

        // CRITICAL label
        const mx = (src.x + tgt.x) / 2
        const my = (src.y + tgt.y) / 2 - 10 / globalScale
        const fs = Math.max(9 / globalScale, 3)
        ctx.save()
        ctx.font = `600 ${fs}px -apple-system, system-ui, sans-serif`
        const text = '\u26A0 CRITICAL'
        const tw = ctx.measureText(text).width
        const px = 3 / globalScale, py = 2 / globalScale

        ctx.fillStyle = '#fef2f2'
        ctx.strokeStyle = '#fca5a5'
        ctx.lineWidth = 0.8 / globalScale
        ctx.beginPath()
        ctx.roundRect(mx - tw / 2 - px, my - fs / 2 - py, tw + px * 2, fs + py * 2, 2 / globalScale)
        ctx.fill()
        ctx.stroke()

        ctx.fillStyle = '#b91c1c'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, mx, my)
        ctx.restore()
      }
    }

    // Node circle
    ctx.globalAlpha = alpha
    const r = n.size

    ctx.beginPath()
    ctx.arc(n.x, n.y, r, 0, 2 * Math.PI)
    ctx.fillStyle = n.color
    ctx.fill()

    if (n.type === 'drug') {
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1 / globalScale
      ctx.stroke()
    }

    // Hover ring
    if (hoveredNodeRef.current?.id === n.id) {
      ctx.beginPath()
      ctx.arc(n.x, n.y, r + 2 / globalScale, 0, 2 * Math.PI)
      ctx.strokeStyle = '#1f2937'
      ctx.lineWidth = 1.5 / globalScale
      ctx.stroke()
    }

    // Label below node
    const fontSize = Math.max(n.type === 'drug' ? 9 / globalScale : 6.5 / globalScale, 2.5)
    ctx.font = `${n.type === 'drug' ? '600' : '400'} ${fontSize}px -apple-system, system-ui, sans-serif`
    const label = n.label
    const textWidth = ctx.measureText(label).width
    const pad = 1.5 / globalScale
    const labelY = n.y + r + fontSize * 0.9

    ctx.fillStyle = `rgba(255,255,255,${alpha * 0.85})`
    ctx.fillRect(n.x - textWidth / 2 - pad, labelY - fontSize / 2 - pad, textWidth + pad * 2, fontSize + pad * 2)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = n.type === 'drug' ? '#111827' : '#6b7280'
    ctx.fillText(label, n.x, labelY)

    ctx.globalAlpha = 1.0
  }, [])

  const nodeCanvasObjectMode = useCallback(() => 'replace' as const, [])

  // Link styling
  const linkColor = useCallback((link: any) => {
    if (!hoveredNodeRef.current) return link.color
    const sid = typeof link.source === 'object' ? link.source?.id : link.source
    const tid = typeof link.target === 'object' ? link.target?.id : link.target
    if (connectedLinksRef.current.has(`${sid}__${tid}`)) return link.color
    return 'rgba(0,0,0,0.03)'
  }, [])

  const linkWidth = useCallback((link: any) => {
    if (!hoveredNodeRef.current) return link.width
    const sid = typeof link.source === 'object' ? link.source?.id : link.source
    const tid = typeof link.target === 'object' ? link.target?.id : link.target
    if (connectedLinksRef.current.has(`${sid}__${tid}`)) return link.width * 1.3
    return 0.15
  }, [])

  const linkParticles = useCallback((link: any) =>
    link.severity === 'critical' ? 4 : 0, [])
  const linkParticleWidth = useCallback((link: any) =>
    link.severity === 'critical' ? 3 : 0, [])
  const linkParticleColor = useCallback(() => '#dc2626', [])

  // Tooltip
  const tooltipInfo = useMemo(() => {
    if (!hoveredNode) return null
    const name = hoveredNode.label
    const details = medicationDetails[name.toLowerCase()]
    let warning = ''
    if (graph) {
      const nl = name.toLowerCase()
      const crits = graph.edges.filter(e =>
        e.severity === 'critical' && e.type === 'interacts_with' &&
        (e.source.includes(nl) || e.target.includes(nl))
      )
      if (crits.length > 0) {
        const others = crits.map(e => {
          const s = e.source.replace('drug-', ''), t = e.target.replace('drug-', '')
          return (s.toLowerCase() === nl ? t : s).replace(/^\w/, c => c.toUpperCase())
        })
        warning = `Critical interaction with ${others.join(', ')}`
      }
    }
    return { name, type: hoveredNode.type, dose: details?.dose, freq: details?.freq, warning }
  }, [hoveredNode, medicationDetails, graph])

  const graphHeight = height - 40

  return (
    <div className="w-full" ref={containerRef}>
      {loading ? (
        <div className="w-full flex items-center justify-center" style={{ height }}>
          <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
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
            <button onClick={handleZoomIn} className="p-1 hover:bg-gray-100 rounded text-gray-400" title="Zoom in">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button onClick={handleZoomOut} className="p-1 hover:bg-gray-100 rounded text-gray-400" title="Zoom out">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button onClick={handleReset} className="p-1 hover:bg-gray-100 rounded text-gray-400" title="Reset">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Graph */}
        <div className="relative bg-white" style={{ height: graphHeight }}>
          <ForceGraph2D
            ref={graphRef}
            graphData={graphData}
            width={getWidth()}
            height={graphHeight}
            devicePixelRatio={dpr}
            nodeCanvasObjectMode={nodeCanvasObjectMode}
            nodeCanvasObject={nodeCanvasObject}
            linkColor={linkColor}
            linkWidth={linkWidth}
            linkDirectionalParticles={linkParticles}
            linkDirectionalParticleWidth={linkParticleWidth}
            linkDirectionalParticleColor={linkParticleColor}
            linkDirectionalParticleSpeed={0.005}
            onNodeClick={handleNodeClick}
            onNodeHover={handleNodeHover}
            nodeRelSize={1}
            cooldownTicks={120}
            d3AlphaDecay={0.02}
            d3VelocityDecay={0.3}
            warmupTicks={60}
            enableNodeDrag={true}
          />

          {/* Legend */}
          <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm border border-gray-200 rounded px-2.5 py-2 text-[10px] text-gray-500 space-y-1 pointer-events-none">
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-[3px] bg-red-600 rounded-full" />
              <span className="text-red-700 font-medium">Critical</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
              <span>Medication</span>
            </div>
            {viewMode === 'conditions' && (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-600" />
                <span>Condition</span>
              </div>
            )}
          </div>

          {/* Hover tooltip */}
          {tooltipInfo && (
            <div className="absolute top-2.5 left-2.5 bg-white border border-gray-200 rounded px-2.5 py-2 shadow-sm max-w-[200px] z-10">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hoveredNode?.color }} />
                <span className="font-semibold text-gray-900 text-xs truncate">{tooltipInfo.name}</span>
                <span className="text-[9px] text-gray-400 capitalize">{tooltipInfo.type}</span>
              </div>
              {tooltipInfo.dose && (
                <p className="text-[11px] text-gray-600">
                  <span className="font-mono">{tooltipInfo.dose}</span>
                  {tooltipInfo.freq && <span className="text-gray-400"> {tooltipInfo.freq}</span>}
                </p>
              )}
              {tooltipInfo.warning && (
                <p className="text-[11px] text-red-600 font-medium mt-0.5">{'\u26A0'} {tooltipInfo.warning}</p>
              )}
            </div>
          )}
        </div>
      </>)}
    </div>
  )
}

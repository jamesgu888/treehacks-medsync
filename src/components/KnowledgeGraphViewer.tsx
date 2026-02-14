'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Network,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Filter,
  Info,
  X,
  Pill,
  Heart,
  Hexagon,
  Circle,
  ArrowRight,
  AlertTriangle,
  ChevronDown
} from 'lucide-react'
import type { GraphNode, GraphEdge, KnowledgeGraph } from '@/lib/knowledge-graph'

// Lazy load the graph component to avoid SSR issues
import dynamic from 'next/dynamic'
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false })

interface KnowledgeGraphViewerProps {
  graph: KnowledgeGraph
  highlightedInteractions?: Array<{
    drug1: string
    drug2: string
    severity: 'critical' | 'major' | 'moderate' | 'minor'
  }>
  title?: string
  height?: number
}

// Node type icons and colors
const NODE_STYLES: Record<string, { color: string, size: number, shape: string }> = {
  drug: { color: '#F97316', size: 8, shape: 'circle' },
  enzyme: { color: '#8B5CF6', size: 10, shape: 'hexagon' },
  condition: { color: '#EF4444', size: 8, shape: 'heart' },
  transporter: { color: '#06B6D4', size: 9, shape: 'diamond' },
  gene: { color: '#22C55E', size: 7, shape: 'square' },
  pathway: { color: '#EC4899', size: 7, shape: 'triangle' }
}

const EDGE_COLORS: Record<string, string> = {
  interacts_with: '#EF4444',
  metabolized_by: '#94A3B8',
  inhibits: '#EF4444',
  induces: '#22C55E',
  treats: '#10B981',
  contraindicated_for: '#DC2626',
  substrate_of: '#60A5FA',
  transported_by: '#06B6D4'
}

const SEVERITY_COLORS = {
  critical: '#DC2626',
  major: '#F97316',
  moderate: '#EAB308',
  minor: '#3B82F6'
}

export default function KnowledgeGraphViewer({
  graph,
  highlightedInteractions = [],
  title = 'Knowledge Graph',
  height = 500
}: KnowledgeGraphViewerProps) {
  const graphRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    showDrugs: true,
    showEnzymes: true,
    showConditions: true,
    showTransporters: true,
    severityFilter: 'all' as 'all' | 'critical' | 'major' | 'moderate'
  })
  const [showFilters, setShowFilters] = useState(false)
  const [graphDimensions, setGraphDimensions] = useState({ width: 800, height })
  
  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setGraphDimensions({
          width: rect.width - 32,
          height: height
        })
      }
    }
    
    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [height])
  
  // Create highlighted edge set
  const highlightedEdges = useMemo(() => {
    const edges = new Set<string>()
    for (const interaction of highlightedInteractions) {
      const d1 = interaction.drug1.toLowerCase()
      const d2 = interaction.drug2.toLowerCase()
      edges.add(`${d1}-${d2}`)
      edges.add(`${d2}-${d1}`)
    }
    return edges
  }, [highlightedInteractions])
  
  // Process graph data for visualization
  const graphData = useMemo(() => {
    // Filter nodes based on filters
    const filteredNodes = graph.nodes.filter(node => {
      if (node.type === 'drug' && !filters.showDrugs) return false
      if (node.type === 'enzyme' && !filters.showEnzymes) return false
      if (node.type === 'condition' && !filters.showConditions) return false
      if (node.type === 'transporter' && !filters.showTransporters) return false
      return true
    })
    
    const nodeIds = new Set(filteredNodes.map(n => n.id))
    
    // Filter edges
    const filteredEdges = graph.edges.filter(edge => {
      if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) return false
      
      // Filter by severity if it's an interaction
      if (filters.severityFilter !== 'all' && edge.severity) {
        const severityOrder = ['critical', 'major', 'moderate', 'minor']
        const filterIdx = severityOrder.indexOf(filters.severityFilter)
        const edgeIdx = severityOrder.indexOf(edge.severity)
        if (edgeIdx > filterIdx) return false
      }
      
      return true
    })
    
    return {
      nodes: filteredNodes.map(node => ({
        ...node,
        val: NODE_STYLES[node.type]?.size || 5
      })),
      links: filteredEdges.map(edge => ({
        source: edge.source,
        target: edge.target,
        type: edge.type,
        severity: edge.severity,
        label: edge.label,
        color: edge.severity ? SEVERITY_COLORS[edge.severity] : EDGE_COLORS[edge.type] || '#64748B'
      }))
    }
  }, [graph, filters])
  
  // Custom node rendering
  const nodeCanvasObject = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const style = NODE_STYLES[node.type] || NODE_STYLES.drug
    const size = style.size
    const isHovered = hoveredNode === node.id
    const isHighlighted = highlightedInteractions.some(
      i => i.drug1.toLowerCase().includes(node.label?.toLowerCase()) ||
           i.drug2.toLowerCase().includes(node.label?.toLowerCase())
    )
    
    // Draw glow for highlighted/hovered nodes
    if (isHovered || isHighlighted) {
      ctx.beginPath()
      ctx.arc(node.x, node.y, size + 4, 0, 2 * Math.PI)
      ctx.fillStyle = isHighlighted ? 'rgba(239, 68, 68, 0.3)' : 'rgba(96, 165, 250, 0.3)'
      ctx.fill()
    }
    
    // Draw node based on type
    ctx.beginPath()
    const nodeColor = node.color || style.color
    
    if (node.type === 'enzyme') {
      // Hexagon
      const a = size
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI / 3) - Math.PI / 6
        const x = node.x + a * Math.cos(angle)
        const y = node.y + a * Math.sin(angle)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
    } else if (node.type === 'condition') {
      // Simple circle with heart-like color
      ctx.arc(node.x, node.y, size, 0, 2 * Math.PI)
    } else if (node.type === 'transporter') {
      // Diamond
      ctx.moveTo(node.x, node.y - size)
      ctx.lineTo(node.x + size, node.y)
      ctx.lineTo(node.x, node.y + size)
      ctx.lineTo(node.x - size, node.y)
      ctx.closePath()
    } else {
      // Default circle for drugs
      ctx.arc(node.x, node.y, size, 0, 2 * Math.PI)
    }
    
    ctx.fillStyle = nodeColor
    ctx.fill()
    
    // Draw border
    ctx.strokeStyle = isHovered ? '#fff' : 'rgba(255,255,255,0.3)'
    ctx.lineWidth = isHovered ? 2 : 1
    ctx.stroke()
    
    // Draw label for hovered or if zoomed in
    if (isHovered || globalScale > 1.5) {
      const label = node.label || node.id
      const fontSize = Math.max(10, 12 / globalScale)
      ctx.font = `${fontSize}px Inter, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillStyle = '#fff'
      ctx.fillText(label, node.x, node.y + size + 3)
    }
  }, [hoveredNode, highlightedInteractions])
  
  // Custom link rendering
  const linkCanvasObject = useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const start = link.source
    const end = link.target
    
    if (!start.x || !end.x) return
    
    // Check if this is a highlighted interaction
    const isHighlighted = link.severity && (
      highlightedInteractions.some(i => {
        const d1 = i.drug1.toLowerCase()
        const d2 = i.drug2.toLowerCase()
        const s = start.label?.toLowerCase() || ''
        const e = end.label?.toLowerCase() || ''
        return (s.includes(d1) && e.includes(d2)) || (s.includes(d2) && e.includes(d1))
      })
    )
    
    ctx.beginPath()
    ctx.moveTo(start.x, start.y)
    ctx.lineTo(end.x, end.y)
    
    ctx.strokeStyle = link.color || '#64748B'
    ctx.lineWidth = isHighlighted ? 3 : link.severity ? 2 : 1
    ctx.globalAlpha = isHighlighted ? 1 : 0.6
    
    // Dashed line for metabolized_by
    if (link.type === 'metabolized_by') {
      ctx.setLineDash([4, 4])
    } else {
      ctx.setLineDash([])
    }
    
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.setLineDash([])
    
    // Draw arrow
    const angle = Math.atan2(end.y - start.y, end.x - start.x)
    const arrowLength = 6
    const midX = (start.x + end.x) / 2
    const midY = (start.y + end.y) / 2
    
    ctx.beginPath()
    ctx.moveTo(midX, midY)
    ctx.lineTo(
      midX - arrowLength * Math.cos(angle - Math.PI / 6),
      midY - arrowLength * Math.sin(angle - Math.PI / 6)
    )
    ctx.lineTo(
      midX - arrowLength * Math.cos(angle + Math.PI / 6),
      midY - arrowLength * Math.sin(angle + Math.PI / 6)
    )
    ctx.closePath()
    ctx.fillStyle = link.color || '#64748B'
    ctx.fill()
  }, [highlightedInteractions])
  
  const handleNodeClick = useCallback((node: any) => {
    setSelectedNode(node)
  }, [])
  
  const handleNodeHover = useCallback((node: any) => {
    setHoveredNode(node?.id || null)
  }, [])
  
  const handleZoomIn = () => {
    if (graphRef.current) {
      const currentZoom = graphRef.current.zoom()
      graphRef.current.zoom(currentZoom * 1.5, 400)
    }
  }
  
  const handleZoomOut = () => {
    if (graphRef.current) {
      const currentZoom = graphRef.current.zoom()
      graphRef.current.zoom(currentZoom / 1.5, 400)
    }
  }
  
  const handleFitView = () => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400, 50)
    }
  }
  
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden" ref={containerRef}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold">{title}</h3>
          <span className="text-xs text-slate-500 ml-2">
            {graphData.nodes.length} nodes · {graphData.links.length} edges
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-lg transition-colors ${
              showFilters ? 'bg-cyan-600 text-white' : 'hover:bg-slate-800 text-slate-400'
            }`}
          >
            <Filter className="w-4 h-4" />
          </button>
          
          {/* Zoom Controls */}
          <div className="flex items-center gap-1 border-l border-slate-700 pl-2">
            <button
              onClick={handleZoomIn}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleFitView}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-slate-800 overflow-hidden"
          >
            <div className="p-4 flex flex-wrap items-center gap-4">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Show:</span>
              
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.showDrugs}
                  onChange={(e) => setFilters(f => ({ ...f, showDrugs: e.target.checked }))}
                  className="rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
                />
                <Pill className="w-4 h-4 text-orange-400" />
                Drugs
              </label>
              
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.showEnzymes}
                  onChange={(e) => setFilters(f => ({ ...f, showEnzymes: e.target.checked }))}
                  className="rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
                />
                <Hexagon className="w-4 h-4 text-purple-400" />
                Enzymes
              </label>
              
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.showConditions}
                  onChange={(e) => setFilters(f => ({ ...f, showConditions: e.target.checked }))}
                  className="rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
                />
                <Heart className="w-4 h-4 text-red-400" />
                Conditions
              </label>
              
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.showTransporters}
                  onChange={(e) => setFilters(f => ({ ...f, showTransporters: e.target.checked }))}
                  className="rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500"
                />
                <Circle className="w-4 h-4 text-cyan-400" />
                Transporters
              </label>
              
              <div className="flex items-center gap-2 border-l border-slate-700 pl-4">
                <span className="text-xs text-slate-500">Severity:</span>
                <select
                  value={filters.severityFilter}
                  onChange={(e) => setFilters(f => ({ ...f, severityFilter: e.target.value as any }))}
                  className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-sm focus:ring-cyan-500 focus:border-cyan-500"
                >
                  <option value="all">All</option>
                  <option value="critical">Critical only</option>
                  <option value="major">Major+</option>
                  <option value="moderate">Moderate+</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Graph Canvas */}
      <div className="relative bg-slate-950" style={{ height: graphDimensions.height }}>
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          width={graphDimensions.width}
          height={graphDimensions.height}
          nodeCanvasObject={nodeCanvasObject}
          linkCanvasObject={linkCanvasObject}
          onNodeClick={handleNodeClick}
          onNodeHover={handleNodeHover}
          backgroundColor="#020617"
          linkDirectionalArrowLength={0}
          cooldownTicks={100}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          warmupTicks={50}
        />
        
        {/* Legend */}
        <div className="absolute bottom-4 left-4 p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span className="text-slate-400">Drug</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-purple-500" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }} />
              <span className="text-slate-400">Enzyme</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-slate-400">Condition</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-cyan-500" style={{ transform: 'rotate(45deg)' }} />
              <span className="text-slate-400">Transporter</span>
            </div>
          </div>
          
          <div className="mt-2 pt-2 border-t border-slate-700 grid grid-cols-2 gap-x-4 gap-y-1">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-red-500" />
              <span className="text-slate-400">Critical</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-orange-500" />
              <span className="text-slate-400">Major</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-yellow-500" />
              <span className="text-slate-400">Moderate</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-slate-500 border-dashed" />
              <span className="text-slate-400">Metabolism</span>
            </div>
          </div>
        </div>
        
        {/* Highlighted Interactions */}
        {highlightedInteractions.length > 0 && (
          <div className="absolute top-4 left-4 p-3 rounded-lg bg-slate-900/90 border border-slate-800 max-w-xs">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Detected Interactions
            </div>
            <div className="space-y-1">
              {highlightedInteractions.slice(0, 3).map((int, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-xs"
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: SEVERITY_COLORS[int.severity] }}
                  />
                  <span className="text-slate-300">{int.drug1}</span>
                  <ArrowRight className="w-3 h-3 text-slate-500" />
                  <span className="text-slate-300">{int.drug2}</span>
                </div>
              ))}
              {highlightedInteractions.length > 3 && (
                <span className="text-xs text-slate-500">
                  +{highlightedInteractions.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Node Detail Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-0 left-0 right-0 p-4 bg-slate-900 border-t border-slate-800"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded text-xs font-medium uppercase"
                    style={{
                      backgroundColor: `${NODE_STYLES[selectedNode.type]?.color}20`,
                      color: NODE_STYLES[selectedNode.type]?.color
                    }}
                  >
                    {selectedNode.type}
                  </span>
                  <h4 className="font-semibold">{selectedNode.label}</h4>
                </div>
                
                <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                  {Object.entries(selectedNode.properties).slice(0, 6).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-slate-500 text-xs capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                      <p className="text-slate-300">
                        {Array.isArray(value) ? value.slice(0, 3).join(', ') + (value.length > 3 ? '...' : '') : String(value)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/**
 * MCP (Model Context Protocol) Server Registry
 * 
 * This module provides a collection of MCP-compatible tools for
 * clinical decision support in medication reconciliation.
 */

import { ehrTools, type EHRContext } from './ehr-server'
import { graphTools, type GraphContext } from './graph-server'
import { labTools, type LabContext } from './lab-server'

export interface MCPTool {
  name: string
  description: string
  inputSchema: {
    type: 'object'
    properties: Record<string, {
      type: string
      description: string
      enum?: string[]
    }>
    required?: string[]
  }
  handler: (params: Record<string, unknown>) => Promise<unknown>
}

export interface MCPServer {
  name: string
  description: string
  version: string
  tools: MCPTool[]
}

// Combine all MCP servers
export const mcpServers: MCPServer[] = [
  {
    name: 'ehr-integration',
    description: 'Electronic Health Record integration tools for accessing patient data',
    version: '1.0.0',
    tools: ehrTools,
  },
  {
    name: 'knowledge-graph',
    description: 'Medical knowledge graph tools for drug interaction analysis',
    version: '1.0.0',
    tools: graphTools,
  },
  {
    name: 'lab-normalization',
    description: 'Laboratory result normalization and interpretation tools',
    version: '1.0.0',
    tools: labTools,
  },
]

// Export all tools in a flat list for Claude
export function getAllTools(): MCPTool[] {
  return mcpServers.flatMap(server => server.tools)
}

// Execute a tool by name
export async function executeTool(
  toolName: string, 
  params: Record<string, unknown>
): Promise<{ success: boolean; result?: unknown; error?: string }> {
  const allTools = getAllTools()
  const tool = allTools.find(t => t.name === toolName)
  
  if (!tool) {
    return { success: false, error: `Tool not found: ${toolName}` }
  }
  
  try {
    const result = await tool.handler(params)
    return { success: true, result }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

// Export individual servers
export { ehrTools, graphTools, labTools }
export type { EHRContext, GraphContext, LabContext }

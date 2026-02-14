import { NextRequest, NextResponse } from 'next/server'
import { mcpServers, getAllTools, executeTool } from '@/mcp'

// GET: List all MCP servers and tools
export async function GET() {
  return NextResponse.json({
    success: true,
    servers: mcpServers.map(s => ({
      name: s.name,
      description: s.description,
      version: s.version,
      toolCount: s.tools.length,
      tools: s.tools.map(t => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema,
      })),
    })),
    totalTools: getAllTools().length,
  })
}

// POST: Execute a tool
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tool, params } = body
    
    if (!tool) {
      return NextResponse.json(
        { success: false, error: 'Missing tool name' },
        { status: 400 }
      )
    }
    
    const result = await executeTool(tool, params || {})
    
    return NextResponse.json({
      success: result.success,
      tool,
      result: result.result,
      error: result.error,
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    )
  }
}

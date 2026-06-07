import { NextRequest, NextResponse } from 'next/server'
import { WebSocketServer, WebSocket } from 'ws'
import { spawn } from 'child_process'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

function getHermesModel(): string {
  const configPath = join(process.env.HOME || '/Users/lijing', '.hermes', 'config.yaml')
  if (existsSync(configPath)) {
    try {
      const config = readFileSync(configPath, 'utf-8')
      const modelMatch = config.match(/default:\s*(.+)/)
      if (modelMatch) return modelMatch[1].trim()
    } catch { /* ignore */ }
  }
  return 'openrouter/owl-alpha'
}

// Store active sessions
const activeSessions = new Map<string, {
  ws: WebSocket
  hermesProc: ReturnType<typeof spawn> | null
  sessionId: string
  connectedAt: number
}>()

// Create WebSocket server - only once
let wss: WebSocketServer | null = null

function getWebSocketServer(): WebSocketServer {
  if (!wss) {
    wss = new WebSocketServer({ noServer: true, path: '/api/ws/chat' })
    
    wss.on('connection', (ws, req) => {
      const url = new URL(req.url || '/', `http://${req.headers.host}`)
      const sessionId = url.searchParams.get('session') || `web-${Date.now()}`
      
      console.log(`[WS] Client connected, session: ${sessionId}`)
      
      activeSessions.set(sessionId, {
        ws,
        hermesProc: null,
        sessionId,
        connectedAt: Date.now(),
      })

      ws.on('message', (data: Buffer) => {
        try {
          const msg = JSON.parse(data.toString())
          handleClientMessage(sessionId, msg)
        } catch (e) {
          console.error('[WS] Invalid message:', e)
        }
      })

      ws.on('close', () => {
        console.log(`[WS] Client disconnected, session: ${sessionId}`)
        const session = activeSessions.get(sessionId)
        if (session?.hermesProc) {
          session.hermesProc.kill()
        }
        activeSessions.delete(sessionId)
      })

      // Send initial state
      ws.send(JSON.stringify({
        type: 'connected',
        sessionId,
        model: getHermesModel(),
      }))
    })
  }
  return wss
}

async function handleClientMessage(sessionId: string, msg: any) {
  const session = activeSessions.get(sessionId)
  if (!session) return

  switch (msg.type) {
    case 'chat': {
      const { text, model } = msg
      if (!text || typeof text !== 'string') return

      const hermesModel = model || getHermesModel()
      const contextMessages = msg.history?.slice(-20) || []
      const history = contextMessages
        .filter((m: any) => m.role === 'user' || m.role === 'assistant')
        .map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n\n')
      
      const query = history
        ? `Conversation history:\n${history}\n\nNow respond to: ${text}`
        : text

      console.log(`[WS] Starting hermes for session ${sessionId}, query: ${text.substring(0, 80)}...`)

      // Send "thinking" state
      session.ws.send(JSON.stringify({ type: 'thinking', active: true }))

      // Spawn hermes chat process
      // Use -Q for quiet mode, --max-turns for safety
      const hermesArgs = [
        'chat', '-q', query,
        '-m', hermesModel,
        '--max-turns', '10',
        '--yolo',
        '--source', 'web',
      ]
      
      // Resume existing session if available
      if (msg.sessionId && msg.sessionId !== sessionId) {
        hermesArgs.push('--resume', msg.sessionId)
      }

      const hermesProc = spawn('/Users/lijing/.local/bin/hermes', hermesArgs, {
        env: { ...process.env, HOME: process.env.HOME || '/Users/lijing' },
      })

      session.hermesProc = hermesProc

      let output = ''
      let stderr = ''

      // Stream stdout chunks
      hermesProc.stdout.on('data', (chunk: Buffer) => {
        const text = chunk.toString()
        // Strip ANSI codes
        const cleaned = text.replace(/\x1b\[[0-9;]*[mGKHF]/g, '').replace(/\x1b\].*?\x07/g, '')
        if (cleaned.trim()) {
          output += cleaned
          // Send incremental content
          session.ws.send(JSON.stringify({
            type: 'stream',
            content: cleaned,
          }))
        }
      })

      hermesProc.stderr.on('data', (chunk: Buffer) => {
        stderr += chunk.toString()
      })

      hermesProc.on('close', (code: number) => {
        console.log(`[WS] Hermes exited code=${code} for session ${sessionId}`)
        
        // Parse output for tool calls and final response
        const { cleanText, toolCalls } = parseHermesOutput(output)
        
        // Send tool activities if any
        for (const tc of toolCalls) {
          session.ws.send(JSON.stringify({
            type: 'tool_start',
            toolCall: tc,
          }))
          session.ws.send(JSON.stringify({
            type: 'tool_end',
            toolCall: { ...tc, status: 'completed' },
          }))
        }

        // Send final message
        session.ws.send(JSON.stringify({
          type: 'message',
          role: 'assistant',
          content: cleanText,
          finished: true,
        }))

        // Send done
        session.ws.send(JSON.stringify({ type: 'thinking', active: false }))

        // Clean up
        if (session.hermesProc === hermesProc) {
          session.hermesProc = null
        }
      })

      hermesProc.on('error', (err: Error) => {
        console.error('[WS] Hermes error:', err.message)
        session.ws.send(JSON.stringify({
          type: 'error',
          message: err.message,
        }))
        session.ws.send(JSON.stringify({ type: 'thinking', active: false }))
        if (session.hermesProc === hermesProc) {
          session.hermesProc = null
        }
      })
      break
    }

    case 'abort': {
      // Abort current running hermes process
      if (session.hermesProc) {
        session.hermesProc.kill()
        session.hermesProc = null
        session.ws.send(JSON.stringify({ type: 'aborted' }))
      }
      break
    }

    default:
      console.log(`[WS] Unknown message type: ${msg.type}`)
  }
}

function parseHermesOutput(raw: string): { cleanText: string; toolCalls: any[] } {
  // Strip box-drawing chars, UI elements
  let text = raw.replace(/[╭╮╰╯─│┌┐└┘├┤┬┴┼═║╔╗╚╝╠╣╦╩╬]/g, '')
  
  // Extract tool-like lines (hermes may output tool calls in verbose mode)
  const toolCalls: any[] = []
  const toolPatterns = [
    /🔧\s*(\w+)\s*$/gim,
    /⚙\s*(\w+)\s*$/gim,
    /Running tool:\s*(\w+)/gim,
  ]
  
  for (const pattern of toolPatterns) {
    let match
    while ((match = pattern.exec(text)) !== null) {
      toolCalls.push({
        id: `tool-${Date.now()}-${toolCalls.length}`,
        name: match[1],
        status: 'completed',
        timestamp: Date.now(),
      })
    }
  }

  // Remove UI noise lines
  const lines = text.split('\n')
  const filtered = lines.filter(line => {
    const t = line.trim()
    if (!t) return false
    if (t.startsWith('Query:')) return false
    if (t.startsWith('Initializing')) return false
    if (t.startsWith('Resume this session')) return false
    if (t.startsWith('Session:')) return false
    if (t.startsWith('Duration:')) return false
    if (t.startsWith('Messages:')) return false
    if (t.startsWith('Iteration budget')) return false
    if (t.startsWith('⚠')) return false
    return true
  })

  return { cleanText: filtered.join('\n').trim(), toolCalls }
}

// HTTP endpoint for Next.js API route (non-streaming fallback)
export async function GET(request: NextRequest) {
  return NextResponse.json({ 
    status: 'WebSocket server active',
    sessions: activeSessions.size,
    endpoint: '/api/ws/chat?session=<sessionId>',
  })
}

// Export for use in server startup
export { getWebSocketServer }

#!/usr/bin/env node
/**
 * Hermes Web WebSocket Bridge
 * 
 * Bridges Web UI clients to Hermes Agent via WebSocket.
 * Each chat message spawns a `hermes chat -q` process and streams
 * the output back to the client in real-time.
 * 
 * Usage: node hermes-ws-bridge.js
 * WebSocket: ws://localhost:3210/chat?session=<sid>
 */

const { WebSocketServer } = require('ws')
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 3210
const HERMES_BIN = '/Users/lijing/.local/bin/hermes'
const CONFIG_PATH = path.join(process.env.HOME || '/Users/lijing', '.hermes', 'config.yaml')

// ---- Helpers ----

function getHermesModel() {
  try {
    const config = fs.readFileSync(CONFIG_PATH, 'utf-8')
    const m = config.match(/default:\s*(.+)/)
    if (m) return m[1].trim()
  } catch { /* ignore */ }
  return 'openrouter/owl-alpha'
}

function stripAnsi(str) {
  return str
    .replace(/\x1b\[[0-9;]*[mGKHF]/g, '')
    .replace(/\x1b\].*?\x07/g, '')
    .replace(/[╭╮╰╯─│┌┐└┘├┤┬┴┼═║╔╗╚╝╠╣╦╩╬]/g, '')
}

function parseOutput(raw) {
  const lines = raw.split('\n')
  const filtered = lines.filter(line => {
    const t = line.trim()
    if (!t) return false
    if (/^(Query:|Initializing|Resume this|Session:|Duration:|Messages:|Iteration budget|⚠|\u256d|\u2570)/.test(t)) return false
    return true
  })
  return { cleanText: filtered.join('\n').trim() }
}

// ---- Session Manager ----

const sessions = new Map() // sessionId -> { ws, hermesProc, model }

// ---- HTTP Server (health check + static) ----

const httpServer = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({
    status: 'running',
    port: PORT,
    activeSessions: sessions.size,
    model: getHermesModel(),
    endpoint: `ws://localhost:${PORT}/chat?session=<sessionId>`,
  }))
})

// ---- WebSocket Server ----

const wss = new WebSocketServer({ server: httpServer, path: '/chat' })

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  const sessionId = url.searchParams.get('session') || `web-${Date.now()}`
  const model = url.searchParams.get('model') || getHermesModel()

  console.log(`[+] Session ${sessionId} connected`)

  sessions.set(sessionId, { ws, hermesProc: null, model, messages: [], hermesSessionId: null })

  // Send connected event (hermesSessionId will be set after first chat response)
  ws.send(JSON.stringify({ type: 'connected', sessionId, model, hermesSessionId: null }))

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString())
      handleMessage(sessionId, msg)
    } catch (e) {
      console.error(`[!] Invalid message from ${sessionId}:`, e.message)
    }
  })

  ws.on('close', () => {
    console.log(`[-] Session ${sessionId} disconnected`)
    const s = sessions.get(sessionId)
    if (s?.hermesProc) {
      s.hermesProc.kill('SIGTERM')
    }
    sessions.delete(sessionId)
  })

  ws.on('error', (err) => {
    console.error(`[!] WS error for ${sessionId}:`, err.message)
  })
})

function handleMessage(sessionId, msg) {
  const session = sessions.get(sessionId)
  if (!session) return

  if (msg.type === 'chat') {
    const { text, history } = msg
    if (!text || typeof text !== 'string') return

    // Abort any running process
    if (session.hermesProc) {
      session.hermesProc.kill('SIGTERM')
      session.hermesProc = null
    }

    // Build query with context
    const recentHistory = (history || []).slice(-20).filter(m => m.role === 'user' || m.role === 'assistant')
    const contextText = recentHistory.length > 0
      ? `Conversation history:\n${recentHistory.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n\n')}\n\nNow respond to: ${text}`
      : text

    const model = msg.model || session.model

    console.log(`[${sessionId}] Query: ${text.substring(0, 100)}...`)

    // Send thinking state
    session.ws.send(JSON.stringify({ type: 'thinking', active: true }))

    // Spawn hermes
    const args = [
      'chat', '-q', contextText,
      '-m', model,
      '--max-turns', '15',
      '--yolo',
      '--source', 'web',
      '--pass-session-id',
    ]

    // Resume Hermes session if provided
    if (msg.resumeSessionId) {
      args.push('--resume', msg.resumeSessionId)
      console.log(`[${sessionId}] Resuming Hermes session: ${msg.resumeSessionId}`)
    }

    const proc = spawn(HERMES_BIN, args, {
      env: { ...process.env, HOME: process.env.HOME || '/Users/lijing' },
      timeout: 600000,
    })

    session.hermesProc = proc

    let output = ''

    proc.stdout.on('data', (chunk) => {
      const cleaned = stripAnsi(chunk.toString())
      if (cleaned.trim()) {
        output += cleaned
        session.ws.send(JSON.stringify({ type: 'stream', content: cleaned }))
      }
    })

    proc.stderr.on('data', (chunk) => {
      const cleaned = stripAnsi(chunk.toString())
      if (cleaned.trim()) {
        session.ws.send(JSON.stringify({ type: 'log', content: cleaned }))
      }
    })

    proc.on('close', (code) => {
      console.log(`[${sessionId}] Hermes exited code=${code}`)

      // Extract Hermes session ID from raw output BEFORE parseOutput filters it
      const sessionMatch = output.match(/Session:\s*([a-zA-Z0-9_-]+)/)
      if (sessionMatch && !session.hermesSessionId) {
        session.hermesSessionId = sessionMatch[1]
        console.log(`[${sessionId}] Captured Hermes session ID: ${session.hermesSessionId}`)
      }

      const { cleanText } = parseOutput(output)

      session.ws.send(JSON.stringify({
        type: 'message',
        role: 'assistant',
        content: cleanText,
        finished: true,
      }))

      // Send the hermes session ID back to client for resume
      if (session.hermesSessionId) {
        session.ws.send(JSON.stringify({ type: 'session', hermesSessionId: session.hermesSessionId }))
      }

      session.ws.send(JSON.stringify({ type: 'thinking', active: false }))

      if (session.hermesProc === proc) {
        session.hermesProc = null
      }
    })

    proc.on('error', (err) => {
      console.error(`[${sessionId}] Error:`, err.message)
      session.ws.send(JSON.stringify({ type: 'error', message: err.message }))
      session.ws.send(JSON.stringify({ type: 'thinking', active: false }))
      if (session.hermesProc === proc) {
        session.hermesProc = null
      }
    })

  } else if (msg.type === 'abort') {
    if (session.hermesProc) {
      session.hermesProc.kill('SIGTERM')
      session.hermesProc = null
      session.ws.send(JSON.stringify({ type: 'aborted' }))
      session.ws.send(JSON.stringify({ type: 'thinking', active: false }))
    }
  }
}

// ---- Start ----

httpServer.listen(PORT, '127.0.0.1', () => {
  console.log(`\n🔌 Hermes WebSocket Bridge running on ws://localhost:${PORT}/chat`)
  console.log(`   Health: http://localhost:${PORT}/`)
  console.log(`   Model: ${getHermesModel()}\n`)
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down...')
  for (const [id, s] of sessions) {
    if (s.hermesProc) s.hermesProc.kill('SIGTERM')
    s.ws.close()
  }
  httpServer.close()
  process.exit(0)
})

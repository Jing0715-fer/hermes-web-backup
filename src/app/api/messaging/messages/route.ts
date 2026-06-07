import { NextResponse } from 'next/server'
import { readdirSync, readFileSync, statSync } from 'fs'
import { join } from 'path'

const SESSIONS_DIR = join(process.env.HOME || '/Users/lijing', '.hermes', 'sessions')

interface SessionMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
}

interface SessionInfo {
  id: string
  name: string
  lastMessage: string
  timestamp: number
  messageCount: number
  model?: string
}

function getRecentSessions(limit = 20): SessionInfo[] {
  try {
    const files = readdirSync(SESSIONS_DIR)
      .filter((f) => f.endsWith('.jsonl'))
      .map((f) => {
        const filePath = join(SESSIONS_DIR, f)
        const stat = statSync(filePath)
        return { name: f, path: filePath, mtime: stat.mtimeMs, size: stat.size }
      })
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, limit)

    return files.map((f) => {
      // Parse session file to get metadata
      let lastMessage = ''
      let messageCount = 0
      let model = ''
      let lastTimestamp = f.mtime

      try {
        const content = readFileSync(f.path, 'utf-8')
        const lines = content.split('\n').filter(Boolean)
        messageCount = lines.length

        // Get last non-empty line for last message
        for (let i = lines.length - 1; i >= 0; i--) {
          try {
            const parsed = JSON.parse(lines[i])
            if (parsed.content) {
              lastMessage = typeof parsed.content === 'string'
                ? parsed.content.slice(0, 100)
                : JSON.stringify(parsed.content).slice(0, 100)
              if (parsed.model) model = parsed.model
              if (parsed.timestamp) lastTimestamp = parsed.timestamp
              break
            }
          } catch {
            // skip malformed lines
          }
        }
      } catch {
        // skip unreadable files
      }

      // Extract session id from filename (remove .jsonl)
      const id = f.name.replace(/\.jsonl$/, '')

      return {
        id,
        name: id,
        lastMessage: lastMessage || 'No messages',
        timestamp: lastTimestamp,
        messageCount,
        model,
      }
    })
  } catch {
    return []
  }
}

function getSessionMessages(sessionId: string, limit = 50): SessionMessage[] {
  try {
    const filePath = join(SESSIONS_DIR, `${sessionId}.jsonl`)
    const content = readFileSync(filePath, 'utf-8')
    const lines = content.split('\n').filter(Boolean)

    const messages: SessionMessage[] = []
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line)
        if (parsed.role && parsed.content) {
          messages.push({
            id: parsed.id || `msg-${messages.length}`,
            role: parsed.role,
            content: typeof parsed.content === 'string'
              ? parsed.content
              : JSON.stringify(parsed.content),
            timestamp: parsed.timestamp || 0,
          })
        }
      } catch {
        // skip malformed lines
      }
    }

    // Return last N messages
    return messages.slice(-limit)
  } catch {
    return []
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('session_id')
  const limit = parseInt(searchParams.get('limit') || '20', 10)

  if (sessionId) {
    const messages = getSessionMessages(sessionId, limit)
    return NextResponse.json({ messages, sessionId })
  }

  const sessions = getRecentSessions(limit)
  return NextResponse.json({ sessions })
}

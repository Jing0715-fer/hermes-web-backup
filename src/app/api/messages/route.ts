import { NextRequest, NextResponse } from 'next/server'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, statSync } from 'fs'
import { join } from 'path'

const DB_PATH = '/Users/lijing/.hermes/state.db'
const SESSIONS_DIR = '/Users/lijing/.hermes/sessions'

interface MessageRow {
  id: string
  session_id: string
  role: string
  content: string
  tool_call_id: string | null
  tool_calls: string | null
  tool_name: string | null
  timestamp: number
  token_count: number | null
  finish_reason: string | null
  reasoning: string | null
  active: number
}

function getSessionFileTimestamp(sessionId: string): number {
  try {
    const sessionFile = join(SESSIONS_DIR, `${sessionId}.jsonl`)
    const stat = statSync(sessionFile)
    return stat.mtimeMs
  } catch {
    return Date.now()
  }
}

function readMessages(sessionId: string): MessageRow[] {
  try {
    const db = new DatabaseSync(DB_PATH, { readOnly: true })
    const stmt = db.prepare(
      'SELECT id, session_id, role, content, COALESCE(tool_call_id,\'\'), COALESCE(tool_calls,\'\'), COALESCE(tool_name,\'\'), "timestamp", COALESCE(token_count,0), COALESCE(finish_reason,\'\'), COALESCE(reasoning,\'\'), active FROM messages WHERE session_id = ? AND active = 1 ORDER BY "timestamp" ASC LIMIT 500'
    )
    const rows = stmt.all(sessionId) as any[]
    db.close()
    return rows.map((row) => ({
      id: row.id ?? row[0],
      session_id: row.session_id ?? row[1],
      role: row.role ?? row[2],
      content: (row.content ?? row[3]) || '',
      tool_call_id: (row.tool_call_id ?? row[4]) || null,
      tool_calls: (row.tool_calls ?? row[5]) || null,
      tool_name: (row.tool_name ?? row[6]) || null,
      timestamp: (row.timestamp ?? row[7]) * 1000,
      token_count: (row.token_count ?? row[8]) || 0,
      finish_reason: (row.finish_reason ?? row[9]) || null,
      reasoning: (row.reasoning ?? row[10]) || null,
      active: (row.active ?? row[11]) || 1,
    }))
  } catch (e) {
    console.error('[API] readMessages error:', e)
    return []
  }
}

function parseToolCalls(content: string, toolCallsStr: string | null): any[] {
  if (!toolCallsStr) return []
  try {
    const calls = JSON.parse(toolCallsStr)
    return Array.isArray(calls) ? calls : []
  } catch {
    return []
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')

  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId is required' }, { status: 400 })
  }

  const rows = readMessages(sessionId)
  const sessionFileTimestamp = getSessionFileTimestamp(sessionId)

  // If all messages have timestamp 0, use session file mtime as fallback
  const allZero = rows.length > 0 && rows.every(r => !r.timestamp || r.timestamp === 0)

  const messages = rows.map((m) => {
    // Parse tool_calls for tool activities
    let toolActivities: any[] = []
    if (m.tool_calls) {
      try {
        const calls = JSON.parse(m.tool_calls)
        toolActivities = (Array.isArray(calls) ? calls : []).map((c: any, i: number) => ({
          id: `${m.id}-tc-${i}`,
          name: c.function?.name || c.name || 'tool',
          status: 'completed',
          input: c.function?.arguments || '',
          output: '',
          timestamp: m.timestamp || sessionFileTimestamp,
        }))
      } catch {}
    }

    // Use actual timestamp, or fallback to session file time for old messages
    const timestamp = m.timestamp && m.timestamp > 0
      ? m.timestamp
      : (allZero ? sessionFileTimestamp + (m.id || 0) * 1000 : Date.now())

    return {
      id: String(m.id),
      role: m.role,
      content: m.content,
      timestamp,
      toolActivities,
      isStreaming: false,
    }
  })

  return NextResponse.json({ messages, count: messages.length })
}

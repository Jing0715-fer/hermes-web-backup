import { NextRequest, NextResponse } from 'next/server'
import { DatabaseSync } from 'node:sqlite'

const DB_PATH = '/Users/lijing/.hermes/state.db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, messages } = body

    if (!sessionId || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Missing sessionId or messages' }, { status: 400 })
    }

    const db = new DatabaseSync(DB_PATH, { readOnly: false })

    // Ensure session exists in DB
    const existingSession = db.prepare('SELECT id FROM sessions WHERE id = ?').get(sessionId) as { id: string } | undefined
    if (!existingSession) {
      db.prepare(`
        INSERT OR IGNORE INTO sessions (id, title, created_at, updated_at, source, model)
        VALUES (?, ?, ?, ?, 'web', 'openrouter/owl-alpha')
      `).run(
        sessionId,
        `Web Chat ${new Date().toLocaleDateString()}`,
        Date.now(),
        Date.now()
      )
    }

    // Insert messages that don't already exist
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO messages (id, session_id, role, content, timestamp, active)
      VALUES (?, ?, ?, ?, ?, 1)
    `)

    const updateSessionStmt = db.prepare(`
      UPDATE sessions SET updated_at = ?, message_count = message_count + ? WHERE id = ?
    `)

    let inserted = 0
    for (const msg of messages) {
      try {
        insertStmt.run(
          msg.id,
          sessionId,
          msg.role,
          msg.content,
          msg.timestamp || Date.now()
        )
        inserted++
      } catch {
        // skip duplicates or errors
      }
    }

    if (inserted > 0) {
      updateSessionStmt.run(Date.now(), inserted, sessionId)
    }

    db.close()

    return NextResponse.json({ success: true, inserted })
  } catch (error) {
    console.error('[chat/save] Error:', error)
    return NextResponse.json({ error: 'Failed to save messages' }, { status: 500 })
  }
}

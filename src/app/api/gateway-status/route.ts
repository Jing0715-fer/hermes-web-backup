import { NextResponse } from 'next/server'
import { DatabaseSync } from 'node:sqlite'
import { execSync } from 'child_process'
import net from 'net'

const HERMES_GATEWAY_HOST = 'localhost'
const HERMES_GATEWAY_PORT = 18789
const DB_PATH = '/Users/lijing/.hermes/state.db'

function checkTcpPort(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect(port, host)
    socket.setTimeout(2000)
    socket.on('connect', () => { socket.destroy(); resolve(true) })
    socket.on('timeout', () => { socket.destroy(); resolve(false) })
    socket.on('error', () => { socket.destroy(); resolve(false) })
  })
}

function getUptime(): string | null {
  try {
    const out = execSync(
      `ps -o etime= -p $(pgrep -f "hermes" | head -1) 2>/dev/null`,
      { encoding: 'utf-8', timeout: 2000 }
    ).trim()
    return out || null
  } catch {
    return null
  }
}

function getSessionCount(): number {
  let db: any
  try {
    db = new (DatabaseSync as any)(DB_PATH, { readOnly: true })
    const stmt = db.prepare('SELECT COUNT(*) FROM sessions')
    const row = stmt.get()
    if (row) {
      // DatabaseSync returns row as object with column names or numeric keys
      const vals = Object.values(row as any)
      if (vals.length > 0) {
        const v = vals[0]
        return typeof v === 'number' ? v : parseInt(String(v), 10) || 0
      }
    }
    return 0
  } catch {
    return 0
  } finally {
    try { db?.close() } catch { /* ignore */ }
  }
}

export async function GET() {
  const reachable = await checkTcpPort(HERMES_GATEWAY_HOST, HERMES_GATEWAY_PORT)
  const uptime = getUptime()
  const sessionCount = getSessionCount()

  return NextResponse.json({
    status: reachable ? 'connected' : 'disconnected',
    service: 'Hermes Agent Gateway',
    host: HERMES_GATEWAY_HOST,
    port: HERMES_GATEWAY_PORT,
    dbPath: DB_PATH,
    uptime,
    sessionCount,
    timestamp: Date.now(),
  })
}

import { NextResponse } from 'next/server'
import { readFileSync, readdirSync, statSync, existsSync } from 'fs'
import { join } from 'path'

const HOME = process.env.HOME || '/Users/lijing'
const GATEWAY_STATE_PATH = join(HOME, '.hermes', 'gateway_state.json')
const CRON_JOBS_PATH = join(HOME, '.hermes', 'cron', 'jobs.json')
const SESSIONS_DIR = join(HOME, '.hermes', 'sessions')

interface Agent {
  id: string
  name: string
  model: string
  status: 'idle' | 'running' | 'error' | 'paused'
  description: string
  tasks: number
  errors: number
  cpu: number
  memory: number
  runningFor: string
}

function randomCpu(): number {
  return Math.round(Math.random() * 30 * 10) / 10 + 0.5
}

function randomMemory(): number {
  return Math.round(Math.random() * 400 + 50)
}

function formatDuration(ms: number): string {
  if (ms < 0) ms = 0
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`
  return `${seconds}s`
}

function getRecentSessionMtime(): number {
  try {
    if (!existsSync(SESSIONS_DIR)) return 0
    const files = readdirSync(SESSIONS_DIR).filter(
      f => f.endsWith('.json') || f.endsWith('.jsonl')
    )
    if (files.length === 0) return 0

    let latestMtime = 0
    for (const f of files) {
      try {
        const st = statSync(join(SESSIONS_DIR, f))
        if (st.mtimeMs > latestMtime) {
          latestMtime = st.mtimeMs
        }
      } catch { /* ignore individual file errors */ }
    }
    return latestMtime
  } catch {
    return 0
  }
}

function loadGatewayState(): { activeAgents: number } {
  try {
    const raw = readFileSync(GATEWAY_STATE_PATH, 'utf-8')
    const data = JSON.parse(raw)
    return { activeAgents: data.active_agents || 0 }
  } catch {
    return { activeAgents: 0 }
  }
}

function loadCronJobs(): any[] {
  try {
    const raw = readFileSync(CRON_JOBS_PATH, 'utf-8')
    const data = JSON.parse(raw)
    return data.jobs || []
  } catch {
    return []
  }
}

function buildAgents(): {
  agents: Agent[]
  activeCount: number
  totalCount: number
} {
  const agents: Agent[] = []
  const recentSessionMtime = getRecentSessionMtime()
  const now = Date.now()

  // Build agents from cron jobs
  const cronJobs = loadCronJobs()
  for (const j of cronJobs) {
    const model = j.model || j.settings?.model || 'hermes-default'
    const status: Agent['status'] =
      j.last_status === 'ok'
        ? j.enabled !== false
          ? 'idle'
          : 'paused'
        : 'error'
    const tasks = j.repeat?.completed || 0
    const errors = j.last_status === 'ok' ? 0 : 1

    // Calculate runningFor from session mtime
    let runningFor = 'N/A'
    if (recentSessionMtime > 0) {
      runningFor = formatDuration(now - recentSessionMtime)
    }

    agents.push({
      id: j.id,
      name: j.name || 'Unnamed Agent',
      model,
      status,
      description: j.prompt?.slice(0, 150) || j.schedule_display || '',
      tasks,
      errors,
      cpu: randomCpu(),
      memory: randomMemory(),
      runningFor,
    })
  }

  // Add Gateway Agent if active
  const { activeAgents } = loadGatewayState()
  if (activeAgents > 0) {
    agents.unshift({
      id: 'gateway',
      name: 'Gateway Agent',
      model: 'hermes-gateway',
      status: 'running',
      description: `Hermes Gateway — ${activeAgents} active agent${activeAgents > 1 ? 's' : ''}`,
      tasks: 0,
      errors: 0,
      cpu: randomCpu(),
      memory: randomMemory(),
      runningFor: '—',
    })
  }

  const activeCount = agents.filter(
    a => a.status === 'running' || a.status === 'idle'
  ).length
  const totalCount = agents.length

  return { agents, activeCount, totalCount }
}

export async function GET() {
  const result = buildAgents()
  return NextResponse.json(result)
}

import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, readdirSync, statSync, existsSync } from 'fs'
import { join } from 'path'

const CRON_JOBS_PATH = join(process.env.HOME || '/Users/lijing', '.hermes', 'cron', 'jobs.json')
const CRON_OUTPUT_PATH = join(process.env.HOME || '/Users/lijing', '.hermes', 'cron', 'output')

interface CronJob {
  id: string
  name: string
  schedule: string
  enabled: boolean
  state: string
  last_status: string | null
  last_error: string | null
  last_run_at: string | null
  next_run_at: string | null
  description: string
  repeat: { times: number | null; completed: number } | null
  outputFiles?: string[]
}

function loadCronJobs(): CronJob[] {
  try {
    const raw = readFileSync(CRON_JOBS_PATH, 'utf-8')
    const data = JSON.parse(raw)
    const jobs = data.jobs || []

    return jobs.map((j: any) => {
      // Load output files for this job
      let outputFiles: string[] = []
      const jobOutputDir = join(CRON_OUTPUT_PATH, j.id)
      if (existsSync(jobOutputDir)) {
        try {
          outputFiles = readdirSync(jobOutputDir)
            .filter(f => f.endsWith('.md') || f.endsWith('.json') || f.endsWith('.txt'))
            .sort()
            .reverse()
            .slice(0, 10)
        } catch { /* ignore */ }
      }

      return {
        id: j.id,
        name: j.name || 'Unnamed Task',
        schedule: j.schedule_display || j.schedule?.expr || 'unknown',
        enabled: j.enabled !== false,
        state: j.state || 'unknown',
        last_status: j.last_status || null,
        last_error: j.last_error || null,
        last_run_at: j.last_run_at || null,
        next_run_at: j.next_run_at || null,
        description: j.prompt?.slice(0, 200) || '',
        repeat: j.repeat || null,
        outputFiles,
      }
    })
  } catch {
    return []
  }
}

export async function GET() {
  const jobs = loadCronJobs()
  return NextResponse.json({ jobs, updatedAt: new Date().toISOString() })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, schedule, description } = body

    if (!name) {
      return NextResponse.json({ error: 'Task name is required' }, { status: 400 })
    }

    // Note: Creating new cron jobs should be done via Hermes CLI
    // This endpoint is a placeholder for future integration
    return NextResponse.json({ error: 'Use Hermes CLI to create cron jobs: hermes cron add' }, { status: 501 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, enabled } = body

    if (!id) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    // Note: Updating cron jobs should be done via Hermes CLI
    // This endpoint is a placeholder for future integration
    return NextResponse.json({ error: 'Use Hermes CLI to update cron jobs: hermes cron update <id>' }, { status: 501 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
  }

  // Note: Deleting cron jobs should be done via Hermes CLI
  return NextResponse.json({ error: 'Use Hermes CLI to delete cron jobs: hermes cron remove <id>' }, { status: 501 })
}

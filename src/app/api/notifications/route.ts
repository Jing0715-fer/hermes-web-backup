import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, readdirSync, existsSync } from 'fs'
import { join } from 'path'

const CRON_JOBS_PATH = join(process.env.HOME || '/Users/lijing', '.hermes', 'cron', 'jobs.json')
const CRON_OUTPUT_PATH = join(process.env.HOME || '/Users/lijing', '.hermes', 'cron', 'output')

interface CronNotification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  category: 'cron'
  timestamp: number
  read: boolean
  jobId: string
  jobName: string
}

function loadCronNotifications(): CronNotification[] {
  const notifications: CronNotification[] = []

  try {
    const raw = readFileSync(CRON_JOBS_PATH, 'utf-8')
    const data = JSON.parse(raw)
    const jobs = data.jobs || []

    for (const job of jobs) {
      // Check for recent output files
      const jobOutputDir = join(CRON_OUTPUT_PATH, job.id)
      if (existsSync(jobOutputDir)) {
        try {
          const files = readdirSync(jobOutputDir)
            .filter(f => f.endsWith('.md') || f.endsWith('.json'))
            .sort()
            .reverse()
            .slice(0, 3) // Last 3 runs

          for (const file of files) {
            const timestamp = parseFileTimestamp(file)
            if (timestamp && Date.now() - timestamp < 86400000) { // Within 24h
              const isError = job.last_status === 'error'
              notifications.push({
                id: `cron-${job.id}-${file}`,
                title: isError ? `Cron Failed: ${job.name}` : `Cron Completed: ${job.name}`,
                message: isError
                  ? (job.last_error || 'Task failed. Check logs for details.')
                  : `Task completed successfully.`,
                type: isError ? 'error' : 'success',
                category: 'cron',
                timestamp,
                read: false,
                jobId: job.id,
                jobName: job.name,
              })
            }
          }
        } catch { /* ignore */ }
      }

      // Also add notification from last_status if recent
      if (job.last_run_at) {
        const lastRunTime = new Date(job.last_run_at).getTime()
        if (Date.now() - lastRunTime < 3600000) { // Within 1 hour, avoid duplicates from output files
          const alreadyNotified = notifications.some(n => n.jobId === job.id && Math.abs(n.timestamp - lastRunTime) < 60000)
          if (!alreadyNotified) {
            const isError = job.last_status === 'error'
            notifications.push({
              id: `cron-${job.id}-status`,
              title: isError ? `Cron Failed: ${job.name}` : `Cron Completed: ${job.name}`,
              message: isError
                ? (job.last_error || 'Task failed.')
                : 'Task completed.',
              type: isError ? 'error' : 'success',
              category: 'cron',
              timestamp: lastRunTime,
              read: false,
              jobId: job.id,
              jobName: job.name,
            })
          }
        }
      }
    }
  } catch {
    // Return empty if file not found
  }

  // Sort by timestamp descending
  return notifications.sort((a, b) => b.timestamp - a.timestamp).slice(0, 20)
}

function parseFileTimestamp(filename: string): number | null {
  // Format: 2026-06-07_03-01-25.md
  const match = filename.match(/^(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})/)
  if (!match) return null
  const [, year, month, day, hour, min, sec] = match
  return new Date(`${year}-${month}-${day}T${hour}:${min}:${sec}`).getTime()
}

export async function GET() {
  const notifications = loadCronNotifications()
  return NextResponse.json({ notifications })
}

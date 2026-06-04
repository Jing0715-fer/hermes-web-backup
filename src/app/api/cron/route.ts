import { NextRequest, NextResponse } from 'next/server'

interface CronTask {
  id: string
  name: string
  schedule: string
  enabled: boolean
  nextRun: string
  lastRun?: string
  description: string
}

let cronTasks: CronTask[] = [
  {
    id: '1',
    name: 'Daily News Summary',
    schedule: '0 9 * * *',
    enabled: true,
    nextRun: 'Tomorrow 9:00 AM',
    lastRun: 'Today 9:00 AM',
    description: 'Generate a daily summary of tech news',
  },
  {
    id: '2',
    name: 'Code Backup',
    schedule: '0 */6 * * *',
    enabled: true,
    nextRun: 'In 2 hours',
    lastRun: '4 hours ago',
    description: 'Backup project code to remote storage',
  },
]

export async function GET() {
  return NextResponse.json({ tasks: cronTasks })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, schedule, description } = body

    if (!name) {
      return NextResponse.json({ error: 'Task name is required' }, { status: 400 })
    }

    const newTask: CronTask = {
      id: `task-${Date.now()}`,
      name,
      schedule: schedule || '0 * * * *',
      enabled: true,
      nextRun: 'Calculating...',
      description: description || 'Custom scheduled task',
    }

    cronTasks = [newTask, ...cronTasks]

    return NextResponse.json({ task: newTask }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, enabled, name, schedule, description } = body

    if (!id) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    cronTasks = cronTasks.map((t) =>
      t.id === id
        ? {
            ...t,
            ...(name !== undefined && { name }),
            ...(schedule !== undefined && { schedule }),
            ...(description !== undefined && { description }),
            ...(enabled !== undefined && { enabled }),
          }
        : t
    )

    return NextResponse.json({ success: true })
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

  cronTasks = cronTasks.filter((t) => t.id !== id)

  return NextResponse.json({ success: true })
}

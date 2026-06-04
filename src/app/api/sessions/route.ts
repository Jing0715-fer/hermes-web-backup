import { NextRequest, NextResponse } from 'next/server'

// In-memory sessions store
let sessions = [
  {
    id: 'session-1',
    name: 'New Chat',
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now(),
    messageCount: 0,
    model: 'hermes-3-llama-3.1-70b',
  },
]

export async function GET() {
  return NextResponse.json({ sessions })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, model } = body

    const newSession = {
      id: `session-${Date.now()}`,
      name: name || 'New Chat',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
      model: model || 'hermes-3-llama-3.1-70b',
    }

    sessions = [newSession, ...sessions]

    return NextResponse.json({ session: newSession }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 })
    }

    sessions = sessions.filter((s) => s.id !== id)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}

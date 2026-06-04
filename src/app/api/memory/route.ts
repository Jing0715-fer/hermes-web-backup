import { NextRequest, NextResponse } from 'next/server'

const memoryEntries = {
  'USER.md': {
    type: 'user',
    content: `# User Profile
- Name: Hermes User
- Preferred Language: English
- Coding Style: TypeScript, functional components
- Interests: AI, Web Development, Open Source`,
    updatedAt: Date.now() - 3600000,
  },
  'MEMORY.md': {
    type: 'memory',
    content: `# Persistent Memory
## Recent Context
- Working on Hermes Desktop web application
- Using Next.js 16 with App Router

## Key Decisions
- Using Zustand for state management
- shadcn/ui for component library`,
    updatedAt: Date.now() - 7200000,
  },
}

export async function GET() {
  return NextResponse.json({ entries: memoryEntries })
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { key, content } = body

    if (!key || !content) {
      return NextResponse.json({ error: 'Key and content are required' }, { status: 400 })
    }

    if (memoryEntries[key as keyof typeof memoryEntries]) {
      memoryEntries[key as keyof typeof memoryEntries].content = content
      memoryEntries[key as keyof typeof memoryEntries].updatedAt = Date.now()
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

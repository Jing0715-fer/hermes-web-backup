import { NextRequest, NextResponse } from 'next/server'
import { readdirSync, readFileSync, statSync } from 'fs'
import { join } from 'path'

const MEMORIES_DIR = join('/Users/lijing/.hermes', 'memories')

type MemoryType = 'memory' | 'user' | 'system' | 'content'

interface MemoryFile {
  id: string
  name: string
  type: MemoryType
  content: string
  size: number
  updatedAt: string
  createdAt: string
}

function inferType(filename: string): MemoryType {
  const upper = filename.toUpperCase()
  if (upper === 'MEMORY.MD') return 'memory'
  if (upper === 'USER.MD') return 'user'
  if (upper === 'SYSTEM.MD') return 'system'
  return 'content'
}

function readMemories(): MemoryFile[] {
  let entries: string[]
  try {
    entries = readdirSync(MEMORIES_DIR)
  } catch {
    return []
  }

  const mdFiles = entries.filter((f) => f.endsWith('.md') || f.endsWith('.MD'))

  return mdFiles.map((filename) => {
    const filePath = join(MEMORIES_DIR, filename)
    let content = ''
    let size = 0
    let updatedAt = new Date(0).toISOString()
    let createdAt = new Date(0).toISOString()

    try {
      const stat = statSync(filePath)
      size = stat.size
      updatedAt = stat.mtime.toISOString()
      createdAt = stat.birthtime.toISOString()
    } catch {
      // ignore stat errors
    }

    try {
      content = readFileSync(filePath, 'utf-8')
    } catch {
      content = ''
    }

    return {
      id: filename,
      name: filename,
      type: inferType(filename),
      content,
      size,
      updatedAt,
      createdAt,
    }
  })
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const nameFilter = searchParams.get('name')

  let memories = readMemories()

  if (nameFilter) {
    memories = memories.filter((m) =>
      m.name.toLowerCase().includes(nameFilter.toLowerCase())
    )
  }

  return NextResponse.json({ memories })
}

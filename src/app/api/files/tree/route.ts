import { NextResponse } from 'next/server'
import { readdirSync, statSync, readFileSync, existsSync } from 'fs'
import { join, basename } from 'path'

const HERMES_HOME = join(process.env.HOME || '/Users/lijing', '.hermes')
const WORKSPACE_ROOT = join(process.env.HOME || '/Users/lijing', 'clawd')

interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
  size?: number
  modified?: string
}

const IGNORE_DIRS = new Set([
  '.git', 'node_modules', '.next', '__pycache__', '.pytest_cache',
  '.DS_Store', 'dist', 'build', '.cache', '.venv', 'venv',
  '.tox', '.mypy_cache', '.eggs', '*.egg-info',
])

const IGNORE_FILES = new Set([
  '.DS_Store', 'Thumbs.db', '.env.local', '.env.production',
])

function formatModified(ms: number): string {
  const diff = Date.now() - ms
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  if (weeks < 5) return `${weeks}w ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

function scanDir(dirPath: string, depth = 0, maxDepth = 3): FileNode[] {
  if (depth > maxDepth) return []

  try {
    const entries = readdirSync(dirPath, { withFileTypes: true })
    const nodes: FileNode[] = []

    for (const entry of entries) {
      if (IGNORE_DIRS.has(entry.name)) continue
      if (IGNORE_FILES.has(entry.name)) continue
      if (entry.name.startsWith('.') && depth > 0) continue // skip hidden files/dirs except at root

      const fullPath = join(dirPath, entry.name)
      const relativePath = fullPath.replace(join(process.env.HOME || '/Users/lijing'), '~')

      if (entry.isDirectory()) {
        const children = scanDir(fullPath, depth + 1, maxDepth)
        nodes.push({
          name: entry.name,
          path: relativePath,
          type: 'directory',
          children,
        })
      } else {
        try {
          const stat = statSync(fullPath)
          nodes.push({
            name: entry.name,
            path: relativePath,
            type: 'file',
            size: stat.size,
            modified: formatModified(stat.mtimeMs),
          })
        } catch {
          // skip unreadable files
        }
      }
    }

    // Sort: directories first, then by name
    return nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
      return a.name.localeCompare(b.name)
    })
  } catch {
    return []
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const root = searchParams.get('root') || 'workspace'
  const maxDepth = parseInt(searchParams.get('depth') || '3', 10)

  let scanPath: string
  switch (root) {
    case 'hermes':
      scanPath = HERMES_HOME
      break
    case 'workspace':
    default:
      scanPath = WORKSPACE_ROOT
      break
  }

  const tree = scanDir(scanPath, 0, maxDepth)

  return NextResponse.json({
    tree,
    root: scanPath,
    scannedAt: new Date().toISOString(),
  })
}

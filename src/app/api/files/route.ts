import { NextRequest, NextResponse } from 'next/server'
import { readdirSync, statSync, existsSync } from 'fs'
import { join } from 'path'

// 读取真实 Hermes Agent 目录（默认根 = ~/.hermes）
// 前端可传入 ?path=<subpath> 浏览子目录
const HERMES_ROOT = '/Users/lijing/.hermes'

const HIDDEN_PREFIXES = ['.', 'node_modules', 'venv', '__pycache__', 'packaging']
const HIDDEN_DIRS = new Set(['ui-tui', 'hermes-setup', 'hermes-agent']) // 体积大的源码目录

function listDir(absPath: string) {
  let entries: { name: string; path: string; type: 'directory' | 'file'; size: number }[]
  try {
    entries = readdirSync(absPath, { withFileTypes: true })
      .filter((d) => {
        if (HIDDEN_PREFIXES.some((p) => d.name.startsWith(p) || d.name === p)) return false
        if (d.isDirectory() && HIDDEN_DIRS.has(d.name)) return false
        return true
      })
      .map((d) => {
        const full = join(absPath, d.name)
        let size = 0
        try {
          const st = statSync(full)
          size = d.isDirectory() ? 0 : st.size
        } catch {
          size = 0
        }
        return {
          name: d.name,
          path: full, // 传绝对路径给前端，便于后续 file preview
          type: d.isDirectory() ? ('directory' as const) : ('file' as const),
          size,
        }
      })
      .sort((a, b) => {
        // 目录优先 + 字母序
        if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
        return a.name.localeCompare(b.name)
      })
  } catch (e) {
    return []
  }
  return entries
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const requested = searchParams.get('path') || HERMES_ROOT

  // 安全检查：必须落在 HERMES_ROOT 之内
  const abs = requested.startsWith('/') ? requested : join(HERMES_ROOT, requested)
  if (!abs.startsWith(HERMES_ROOT)) {
    return NextResponse.json({ error: 'Path must be inside hermes home' }, { status: 403 })
  }
  if (!existsSync(abs)) {
    return NextResponse.json({ error: 'Path not found', path: abs }, { status: 404 })
  }

  const stat = statSync(abs)
  if (!stat.isDirectory()) {
    return NextResponse.json({ error: 'Path is a file, not a directory' }, { status: 400 })
  }

  const files = listDir(abs)
  return NextResponse.json({ path: abs, files })
}

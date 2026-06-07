import { NextRequest, NextResponse } from 'next/server'
import { readdirSync, statSync, readFileSync, existsSync } from 'fs'
import { join } from 'path'

// 读取真实 Hermes Agent skills 目录
// 数据源：~/.hermes/skills/<category>/<skill>/SKILL.md
const SKILLS_ROOT = '/Users/lijing/.hermes/skills'

interface Skill {
  id: string
  name: string
  description: string
  category: string
  path: string
  hasReadme: boolean
}

function parseFrontmatter(content: string): { description: string } {
  // 解析 YAML frontmatter (--- description: ... ---)
  const m = content.match(/^---\n([\s\S]*?)\n---/)
  if (!m) return { description: '' }
  const descMatch = m[1].match(/description:\s*(.+)/)
  return { description: descMatch ? descMatch[1].trim() : '' }
}

function listSkills(): Skill[] {
  if (!existsSync(SKILLS_ROOT)) return []
  const skills: Skill[] = []
  const categories = readdirSync(SKILLS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()

  for (const category of categories) {
    const catPath = join(SKILLS_ROOT, category)
    const entries = readdirSync(catPath, { withFileTypes: true })
      .filter((d) => d.isDirectory())
    for (const entry of entries) {
      const skillPath = join(catPath, entry.name)
      const skillMd = join(skillPath, 'SKILL.md')
      const readmeMd = join(skillPath, 'README.md')
      const descPath = existsSync(skillMd) ? skillMd : existsSync(readmeMd) ? readmeMd : null
      let description = ''
      if (descPath) {
        try {
          const content = readFileSync(descPath, 'utf-8')
          const fm = parseFrontmatter(content)
          description = fm.description || content.split('\n').find((l) => l.trim() && !l.startsWith('#'))?.trim().slice(0, 200) || ''
        } catch {
          // ignore
        }
      }
      skills.push({
        id: `${category}/${entry.name}`,
        name: entry.name,
        description,
        category,
        path: skillPath,
        hasReadme: !!descPath,
      })
    }
  }
  return skills
}

let cachedSkills: { data: Skill[]; ts: number } | null = null
const CACHE_TTL = 60_000 // 60s 缓存

export async function GET() {
  if (cachedSkills && Date.now() - cachedSkills.ts < CACHE_TTL) {
    return NextResponse.json({ skills: cachedSkills.data })
  }
  const skills = listSkills()
  cachedSkills = { data: skills, ts: Date.now() }
  return NextResponse.json({ skills })
}

export async function POST(request: NextRequest) {
  // 真实 skills 是文件系统，POST 仅清除缓存让前端重新拉取
  cachedSkills = null
  return NextResponse.json({ success: true, note: 'Cache cleared' })
}

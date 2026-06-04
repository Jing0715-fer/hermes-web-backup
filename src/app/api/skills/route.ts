import { NextResponse } from 'next/server'

const MOCK_SKILLS = [
  { id: '1', name: 'Code Generator', description: 'Generate production-ready code from natural language descriptions', category: 'Automation', version: '2.1.0', author: 'Nous Research', installed: true },
  { id: '2', name: 'Web Researcher', description: 'Deep web research with source verification and summarization', category: 'Analysis', version: '1.4.2', author: 'Hermes Community', installed: true },
  { id: '3', name: 'Creative Writer', description: 'Generate creative content including stories, poems, and marketing copy', category: 'Creative', version: '3.0.1', author: 'Nous Research', installed: false },
  { id: '4', name: 'Data Analyst', description: 'Analyze datasets, create visualizations, and generate insights', category: 'Analysis', version: '1.8.0', author: 'DataOps Team', installed: true },
  { id: '5', name: 'Task Manager', description: 'Break down complex tasks into manageable steps and track progress', category: 'Management', version: '2.3.0', author: 'Productivity Hub', installed: false },
  { id: '6', name: 'Email Composer', description: 'Draft professional emails with proper tone and formatting', category: 'Communication', version: '1.2.0', author: 'Hermes Community', installed: false },
  { id: '7', name: 'Security Scanner', description: 'Scan code and configs for security vulnerabilities', category: 'Security', version: '1.0.5', author: 'SecureLab', installed: false },
  { id: '8', name: 'Doc Generator', description: 'Generate documentation from code comments and structure', category: 'Automation', version: '2.0.0', author: 'DevTools Inc', installed: true },
]

export async function GET() {
  return NextResponse.json({ skills: MOCK_SKILLS })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { skillId, action } = body

    if (!skillId) {
      return NextResponse.json({ error: 'Skill ID is required' }, { status: 400 })
    }

    const skill = MOCK_SKILLS.find((s) => s.id === skillId)
    if (!skill) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      skill: { ...skill, installed: action === 'install' },
    })
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

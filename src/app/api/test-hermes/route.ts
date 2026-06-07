import { NextRequest, NextResponse } from 'next/server'
import { spawn } from 'child_process'
import { existsSync } from 'fs'

function findHermes(): string | null {
  // Common hermes locations
  const candidates = [
    '/Users/lijing/.local/bin/hermes',
    '/Users/lijing/.hermes/hermes-agent/venv/bin/hermes',
    '/usr/local/bin/hermes',
  ]
  for (const c of candidates) {
    if (existsSync(c)) return c
  }
  // Try to find via which
  try {
    const { execSync } = require('child_process')
    const path = execSync('which hermes', { timeout: 5000 }).toString().trim()
    if (path) return path
  } catch { /* ignore */ }
  return null
}

export async function GET(request: NextRequest) {
  const hermesPath = findHermes()
  if (!hermesPath) {
    return NextResponse.json({ success: false, error: 'hermes binary not found' }, { status: 500 })
  }

  try {
    const result = await new Promise<string>((resolve, reject) => {
      const child = spawn(hermesPath, ['chat', '-q', 'reply with exactly: pong', '-m', 'openrouter/owl-alpha', '--max-turns', '1', '--yolo'], {
        env: { ...process.env, HOME: process.env.HOME || '/Users/lijing' },
        timeout: 60000,
      })
      let stdout = ''
      let stderr = ''
      child.stdout.on('data', (d: Buffer) => { stdout += d.toString() })
      child.stderr.on('data', (d: Buffer) => { stderr += d.toString() })
      child.on('close', (code: number) => {
        if (code === 0) resolve(stdout.trim())
        else reject(new Error(`Exit ${code}: ${stderr.slice(0, 200)}`))
      })
      child.on('error', reject)
    })
    return NextResponse.json({ success: true, output: result, hermesPath })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message, hermesPath }, { status: 500 })
  }
}

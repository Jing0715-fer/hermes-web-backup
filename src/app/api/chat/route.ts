import { NextRequest, NextResponse } from 'next/server'
import { spawn } from 'child_process'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

function getHermesModel(): string {
  const configPath = join(process.env.HOME || '/Users/lijing', '.hermes', 'config.yaml')
  if (existsSync(configPath)) {
    try {
      const config = readFileSync(configPath, 'utf-8')
      const modelMatch = config.match(/default:\s*(.+)/)
      if (modelMatch) return modelMatch[1].trim()
    } catch { /* ignore */ }
  }
  return 'openrouter/owl-alpha'
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages, sessionId } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 })
    }

    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')
    if (!lastUserMsg) {
      return NextResponse.json({ error: 'No user message found' }, { status: 400 })
    }

    const model = getHermesModel()

    // Build query: use the last user message directly, prepend context
    const contextMessages = messages.slice(-10)
    const history = contextMessages
      .filter(m => m !== lastUserMsg)
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n\n')
    
    const query = history
      ? `Conversation history:\n${history}\n\nNow respond to: ${lastUserMsg.content}`
      : lastUserMsg.content

    console.log('[chat API] Spawning hermes for query:', query.substring(0, 120) + '...')

    const encoder = new TextEncoder()
    const readableStream = new ReadableStream({
      start(controller) {
        const child = spawn('/Users/lijing/.local/bin/hermes', [
          'chat', '-q', query,
          '-m', model,
          '--max-turns', '5',
          '--yolo',
          ...(sessionId ? ['--resume', sessionId] : []),
        ], {
          env: { ...process.env, HOME: process.env.HOME || '/Users/lijing' },
          timeout: 300000,
        })

        let rawOutput = ''
        let stderr = ''

        child.stdout.on('data', (data: Buffer) => {
          const text = data.toString()
          rawOutput += text
          // Strip ANSI escape codes but keep structure
          const cleaned = text.replace(/\x1b\[[0-9;]*[mGKHF]/g, '').replace(/\x1b\].*?\x07/g, '')
          if (cleaned.trim().length > 0) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: cleaned })}\n\n`))
          }
        })

        child.stderr.on('data', (data: Buffer) => {
          stderr += data.toString()
        })

        child.on('close', (code: number) => {
          console.log(`[chat API] Hermes exited code=${code}, output=${rawOutput.length}chars`)
          if (code !== 0 && rawOutput.trim().length === 0) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: `\n[Hermes error: exit code ${code}]` })}\n\n`))
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        })

        child.on('error', (err: Error) => {
          console.error('[chat API] Spawn error:', err)
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: `\n[Error: ${err.message}]` })}\n\n`))
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        })
      },
    })

    return new NextResponse(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    console.error('Chat API error:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

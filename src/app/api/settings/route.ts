import { NextRequest, NextResponse } from 'next/server'

const defaultSettings = {
  providers: [
    { id: 'openai', name: 'OpenAI', apiKey: '', enabled: true },
    { id: 'anthropic', name: 'Anthropic', apiKey: '', enabled: true },
    { id: 'openrouter', name: 'OpenRouter', apiKey: '', enabled: false },
    { id: 'nous', name: 'Nous Portal', apiKey: '', enabled: false },
  ],
  activeModel: 'hermes-3-llama-3.1-70b',
  activeProvider: 'nous',
  tools: [
    { id: 'web-search', name: 'Web Search', enabled: true },
    { id: 'browser', name: 'Browser', enabled: true },
    { id: 'terminal', name: 'Terminal', enabled: true },
    { id: 'file-edit', name: 'File Edit', enabled: true },
    { id: 'code-interpreter', name: 'Code Interpreter', enabled: false },
  ],
  theme: 'dark',
  language: 'en',
  voiceEnabled: false,
}

let settings = { ...defaultSettings }

export async function GET() {
  return NextResponse.json({ settings })
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    settings = { ...settings, ...body }
    return NextResponse.json({ settings })
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

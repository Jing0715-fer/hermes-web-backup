import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages, model } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 })
    }

    // Use z-ai-web-dev-sdk for LLM chat completions
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const client = await ZAI.create()

    const systemMessage = {
      role: 'assistant' as const,
      content: `You are Hermes, an advanced AI assistant created by Nous Research. You are running inside the Hermes Desktop application — a powerful AI agent workspace.

Your capabilities include:
- Code generation, analysis, and debugging
- Web research and information synthesis
- File management and editing
- Task automation and scheduling
- Multi-agent orchestration

Guidelines:
- Be helpful, accurate, and concise
- Use markdown formatting for better readability
- When using tools, describe what you're doing
- Ask for clarification when needed
- Write clean, well-documented code
- Support the user in their development workflow`,
    }

    const allMessages = [systemMessage, ...messages.map((m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))]

    // Try non-streaming first for reliability
    const completion = await client.chat.completions.create({
      messages: allMessages,
      thinking: { type: 'disabled' },
    })

    const responseContent = completion.choices?.[0]?.message?.content || 'No response generated.'

    // Return as a simulated stream for consistent frontend handling
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        // Simulate streaming by sending words one at a time
        const words = responseContent.split(' ')
        let i = 0
        const interval = setInterval(() => {
          if (i < words.length) {
            const content = (i === 0 ? '' : ' ') + words[i]
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`))
            i++
          } else {
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
            controller.close()
            clearInterval(interval)
          }
        }, 20)
      },
    })

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat API error:', error)

    // Fallback: return a helpful message if the LLM service is unavailable
    const fallbackContent = `I'm Hermes, your AI assistant. I encountered an issue connecting to the language model service.

**To get started, please configure your API key:**
1. Go to **Settings** → **Providers**
2. Add your API key for OpenAI, Anthropic, or another provider
3. Select your preferred model from the dropdown

Once configured, I'll be able to help you with:
- \`Code generation and debugging\`
- \`Web research and analysis\`
- \`File management and editing\`
- \`Task automation\`

Feel free to explore the sidebar to check out other features like **Skills**, **Cron Tasks**, **Agents**, and more!`

    // Return as a stream for consistency
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        const words = fallbackContent.split(' ')
        let i = 0
        const interval = setInterval(() => {
          if (i < words.length) {
            const content = (i === 0 ? '' : ' ') + words[i]
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`))
            i++
          } else {
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
            controller.close()
            clearInterval(interval)
          }
        }, 30)
      },
    })

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  }
}

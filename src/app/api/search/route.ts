import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { query, num = 5 } = await request.json()

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      )
    }

    // Dynamically import z-ai-web-dev-sdk (server-side only)
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const zai = await ZAI.create()

    const results = await zai.functions.invoke('web_search', {
      query: query,
      num: Math.min(num, 10),
    })

    // Format results for the chat panel
    const formatted = Array.isArray(results)
      ? results.map((item: { url?: string; name?: string; snippet?: string; host_name?: string; date?: string }, index: number) => ({
          position: index + 1,
          title: item.name || 'Untitled',
          url: item.url || '',
          snippet: item.snippet || '',
          domain: item.host_name || '',
          date: item.date || '',
        }))
      : []

    return NextResponse.json({
      success: true,
      query,
      results: formatted,
      totalResults: formatted.length,
    })
  } catch (error) {
    console.error('Web search error:', error)
    return NextResponse.json(
      { error: 'Search failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

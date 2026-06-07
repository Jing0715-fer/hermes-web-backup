import { NextResponse } from 'next/server'

const HERMES_API = 'http://localhost:18789'

export async function GET() {
  try {
    const res = await fetch(`${HERMES_API}/api/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    })
    if (res.ok) {
      const data = await res.json().catch(() => ({}))
      return NextResponse.json({ status: 'connected', ...data })
    }
    return NextResponse.json({ status: 'error', httpStatus: res.status }, { status: 502 })
  } catch {
    return NextResponse.json({ status: 'disconnected' }, { status: 503 })
  }
}

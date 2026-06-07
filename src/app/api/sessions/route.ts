import { NextRequest, NextResponse } from 'next/server'
import { execSync } from 'child_process'

// 读取真实 Hermes Agent sessions 数据
// 数据源：~/.hermes/state.db 的 sessions 表

interface HermesSession {
  id: string
  source: string
  user_id: string | null
  model: string | null
  started_at: number
  ended_at: number | null
  end_reason: string | null
  message_count: number
  tool_call_count: number
  input_tokens: number
  output_tokens: number
}

function readSessions(): HermesSession[] {
  try {
    const out = execSync(
      `sqlite3 -separator '|' /Users/lijing/.hermes/state.db "SELECT id, source, COALESCE(user_id,''), COALESCE(model,''), started_at, COALESCE(ended_at,0), COALESCE(end_reason,''), message_count, tool_call_count, input_tokens, output_tokens FROM sessions ORDER BY started_at DESC LIMIT 100"`,
      { encoding: 'utf-8', timeout: 5000 }
    ).trim()
    if (!out) return []
    return out.split('\n').map((line) => {
      const [id, source, user_id, model, started_at, ended_at, end_reason, message_count, tool_call_count, input_tokens, output_tokens] = line.split('|')
      return {
        id,
        source,
        user_id: user_id || null,
        model: model || null,
        started_at: parseFloat(started_at) * 1000,
        ended_at: parseFloat(ended_at) * 1000 || null,
        end_reason: end_reason || null,
        message_count: parseInt(message_count, 10) || 0,
        tool_call_count: parseInt(tool_call_count, 10) || 0,
        input_tokens: parseInt(input_tokens, 10) || 0,
        output_tokens: parseInt(output_tokens, 10) || 0,
      }
    })
  } catch (e) {
    console.error('readSessions error:', e)
    return []
  }
}

function toDisplay(s: HermesSession) {
  // 给前端看的格式（与原 mock 字段兼容）
  // 名称规则：feishu session 用日期，其他用 source
  const d = new Date(s.started_at)
  const dateStr = d.toISOString().slice(0, 10)
  let name = `${s.source} · ${dateStr}`
  if (s.user_id) name += ` · ${s.user_id.slice(0, 8)}`
  return {
    id: s.id,
    name,
    createdAt: s.started_at,
    updatedAt: s.ended_at || s.started_at,
    messageCount: s.message_count,
    toolCallCount: s.tool_call_count,
    model: s.model,
    source: s.source,
    endReason: s.end_reason,
    inputTokens: s.input_tokens,
    outputTokens: s.output_tokens,
  }
}

export async function GET() {
  const sessions = readSessions().map(toDisplay)
  return NextResponse.json({ sessions })
}

export async function DELETE(request: NextRequest) {
  // hermes sessions 在 sqlite 中是只读视图，不能从 web-ui 删除
  // 仍然返回 200 以保持前端兼容
  return NextResponse.json({ success: true, note: 'Sessions are managed by Hermes Agent itself' })
}

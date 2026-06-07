import { NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'

const CHANNEL_DIRECTORY = join(process.env.HOME || '/Users/lijing', '.hermes', 'channel_directory.json')

export interface MessagingChannel {
  id: string
  name: string
  type: 'telegram' | 'discord' | 'slack' | 'whatsapp' | 'signal' | 'email' | 'feishu' | 'matrix'
  connected: boolean
  status: 'online' | 'offline' | 'error'
  description: string
  lastActivity?: string
  config?: Record<string, string>
}

function loadChannels(): MessagingChannel[] {
  try {
    const raw = readFileSync(CHANNEL_DIRECTORY, 'utf-8')
    const data = JSON.parse(raw)
    const platforms = data.platforms || {}
    const channels: MessagingChannel[] = []

    const typeMap: Record<string, MessagingChannel['type']> = {
      telegram: 'telegram',
      discord: 'discord',
      slack: 'slack',
      whatsapp: 'whatsapp',
      signal: 'signal',
      email: 'email',
      feishu: 'feishu',
      matrix: 'matrix',
    }

    for (const [platform, items] of Object.entries(platforms)) {
      const type = typeMap[platform] || platform
      if (Array.isArray(items)) {
        for (const item of items) {
          channels.push({
            id: item.id || `${platform}-${channels.length}`,
            name: item.name || platform,
            type: type as MessagingChannel['type'],
            connected: true,
            status: 'online',
            description: `${platform} channel`,
            lastActivity: undefined,
            config: {},
          })
        }
      }
    }

    return channels
  } catch {
    return []
  }
}

export async function GET() {
  const channels = loadChannels()
  return NextResponse.json({ channels, updatedAt: new Date().toISOString() })
}

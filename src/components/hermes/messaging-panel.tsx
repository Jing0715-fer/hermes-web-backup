'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Send,
  MessageCircle,
  Wifi,
  WifiOff,
  Settings,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'

interface Channel {
  id: string
  name: string
  type: 'telegram' | 'discord' | 'slack' | 'whatsapp' | 'signal' | 'email'
  connected: boolean
  status: 'online' | 'offline' | 'error'
  description: string
  webhookUrl?: string
}

const MOCK_CHANNELS: Channel[] = [
  {
    id: '1',
    name: 'Telegram Bot',
    type: 'telegram',
    connected: true,
    status: 'online',
    description: 'Main Telegram bot for direct messages',
    webhookUrl: 'https://api.telegram.org/bot***',
  },
  {
    id: '2',
    name: 'Discord Server',
    type: 'discord',
    connected: true,
    status: 'online',
    description: 'Hermes AI assistant in Discord channels',
    webhookUrl: 'https://discord.com/api/webhooks/***',
  },
  {
    id: '3',
    name: 'Slack Workspace',
    type: 'slack',
    connected: false,
    status: 'offline',
    description: 'Slack integration for team collaboration',
  },
  {
    id: '4',
    name: 'WhatsApp',
    type: 'whatsapp',
    connected: false,
    status: 'offline',
    description: 'WhatsApp Business API integration',
  },
  {
    id: '5',
    name: 'Signal',
    type: 'signal',
    connected: false,
    status: 'offline',
    description: 'Signal messaging gateway (experimental)',
  },
  {
    id: '6',
    name: 'Email Gateway',
    type: 'email',
    connected: false,
    status: 'offline',
    description: 'Send and receive emails via SMTP/IMAP',
  },
]

const CHANNEL_COLORS: Record<string, string> = {
  telegram: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
  discord: 'from-indigo-500/20 to-indigo-600/20 border-indigo-500/30',
  slack: 'from-purple-500/20 to-purple-600/20 border-purple-500/30',
  whatsapp: 'from-green-500/20 to-green-600/20 border-green-500/30',
  signal: 'from-blue-400/20 to-blue-300/20 border-blue-400/30',
  email: 'from-amber-500/20 to-amber-600/20 border-amber-500/30',
}

const CHANNEL_ICONS: Record<string, string> = {
  telegram: '📱',
  discord: '🎮',
  slack: '💼',
  whatsapp: '💬',
  signal: '🔒',
  email: '📧',
}

export function MessagingPanel() {
  const [channels, setChannels] = useState<Channel[]>(MOCK_CHANNELS)

  const toggleConnection = (id: string) => {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, connected: !c.connected, status: !c.connected ? 'online' : 'offline' }
          : c
      )
    )
  }

  const onlineCount = channels.filter((c) => c.connected).length

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Messaging</h2>
        <Badge variant="outline" className="border-hermes-border text-muted-foreground">
          <Wifi className="w-3 h-3 mr-1 text-hermes-success" />
          {onlineCount} connected
        </Badge>
      </div>

      <div className="mb-4 p-3 rounded-lg border border-hermes-border bg-hermes-surface">
        <div className="flex items-center gap-2 mb-1">
          <Send className="w-4 h-4 text-hermes-amber" />
          <span className="text-sm font-medium text-hermes-gold">Gateway Channels</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Connect messaging platforms to enable Hermes as an AI assistant across your communication channels.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
        {channels.map((channel) => (
          <motion.div
            key={channel.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className={`bg-gradient-to-br ${CHANNEL_COLORS[channel.type]} border hover:shadow-sm transition-all`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-hermes-bg/50 flex items-center justify-center text-lg">
                      {CHANNEL_ICONS[channel.type]}
                    </div>
                    <div>
                      <CardTitle className="text-sm text-hermes-cornsilk">{channel.name}</CardTitle>
                      <CardDescription className="text-[10px] capitalize">{channel.type} Channel</CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={channel.connected}
                    onCheckedChange={() => toggleConnection(channel.id)}
                    className="data-[state=checked]:bg-hermes-success data-[state=unchecked]:bg-hermes-border"
                  />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-muted-foreground mb-2">{channel.description}</p>
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      channel.connected
                        ? 'border-hermes-success/30 text-hermes-success'
                        : channel.status === 'error'
                        ? 'border-hermes-error/30 text-hermes-error'
                        : 'border-hermes-border text-muted-foreground'
                    }`}
                  >
                    {channel.connected ? (
                      <><Wifi className="w-3 h-3 mr-1" /> Connected</>
                    ) : channel.status === 'error' ? (
                      <><WifiOff className="w-3 h-3 mr-1" /> Error</>
                    ) : (
                      <><WifiOff className="w-3 h-3 mr-1" /> Disconnected</>
                    )}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-[10px] text-muted-foreground hover:text-hermes-gold"
                  >
                    <Settings className="w-3 h-3 mr-1" /> Configure
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

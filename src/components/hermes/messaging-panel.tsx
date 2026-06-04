'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send,
  MessageCircle,
  Wifi,
  WifiOff,
  Settings,
  ExternalLink,
  Link2,
  Key,
  Globe,
  Loader2,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'

interface Channel {
  id: string
  name: string
  type: 'telegram' | 'discord' | 'slack' | 'whatsapp' | 'signal' | 'email'
  connected: boolean
  status: 'online' | 'offline' | 'error'
  description: string
  webhookUrl?: string
  botToken?: string
  serverId?: string
}

const MOCK_CHANNELS: Channel[] = [
  {
    id: '1', name: 'Telegram Bot', type: 'telegram', connected: true, status: 'online',
    description: 'Main Telegram bot for direct messages',
    webhookUrl: 'https://api.telegram.org/bot***', botToken: '***hidden***',
  },
  {
    id: '2', name: 'Discord Server', type: 'discord', connected: true, status: 'online',
    description: 'Hermes AI assistant in Discord channels',
    webhookUrl: 'https://discord.com/api/webhooks/***', serverId: '123456789',
  },
  {
    id: '3', name: 'Slack Workspace', type: 'slack', connected: false, status: 'offline',
    description: 'Slack integration for team collaboration',
  },
  {
    id: '4', name: 'WhatsApp', type: 'whatsapp', connected: false, status: 'offline',
    description: 'WhatsApp Business API integration',
  },
  {
    id: '5', name: 'Signal', type: 'signal', connected: false, status: 'offline',
    description: 'Signal messaging gateway (experimental)',
  },
  {
    id: '6', name: 'Email Gateway', type: 'email', connected: false, status: 'error',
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

const CHANNEL_FIELDS: Record<string, { label: string; placeholder: string; key: string }[]> = {
  telegram: [
    { label: 'Bot Token', placeholder: 'Enter your Telegram bot token', key: 'botToken' },
    { label: 'Webhook URL', placeholder: 'https://api.telegram.org/bot...', key: 'webhookUrl' },
  ],
  discord: [
    { label: 'Bot Token', placeholder: 'Enter your Discord bot token', key: 'botToken' },
    { label: 'Server ID', placeholder: 'Enter your Discord server ID', key: 'serverId' },
    { label: 'Webhook URL', placeholder: 'https://discord.com/api/webhooks/...', key: 'webhookUrl' },
  ],
  slack: [
    { label: 'Bot Token', placeholder: 'xoxb-...', key: 'botToken' },
    { label: 'Webhook URL', placeholder: 'https://hooks.slack.com/services/...', key: 'webhookUrl' },
  ],
  whatsapp: [
    { label: 'API Key', placeholder: 'Enter your WhatsApp Business API key', key: 'botToken' },
    { label: 'Phone Number ID', placeholder: 'Enter your phone number ID', key: 'webhookUrl' },
  ],
  signal: [
    { label: 'Phone Number', placeholder: '+1 (555) 000-0000', key: 'botToken' },
    { label: 'Signal Server URL', placeholder: 'http://localhost:8080', key: 'webhookUrl' },
  ],
  email: [
    { label: 'SMTP Host', placeholder: 'smtp.gmail.com', key: 'botToken' },
    { label: 'IMAP Host', placeholder: 'imap.gmail.com', key: 'serverId' },
    { label: 'Email Address', placeholder: 'your@email.com', key: 'webhookUrl' },
  ],
}

export function MessagingPanel() {
  const [channels, setChannels] = useState<Channel[]>(MOCK_CHANNELS)
  const [connectDialogOpen, setConnectDialogOpen] = useState(false)
  const [connectingChannel, setConnectingChannel] = useState<Channel | null>(null)
  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [isConnecting, setIsConnecting] = useState(false)

  const onlineCount = channels.filter((c) => c.connected).length

  const openConnectDialog = (channel: Channel) => {
    setConnectingChannel(channel)
    setFormValues({})
    setConnectDialogOpen(true)
  }

  const handleConnect = () => {
    if (!connectingChannel) return
    setIsConnecting(true)

    // Simulate connection
    setTimeout(() => {
      setChannels((prev) =>
        prev.map((c) =>
          c.id === connectingChannel.id
            ? { ...c, connected: true, status: 'online' }
            : c
        )
      )
      setIsConnecting(false)
      setConnectDialogOpen(false)
      toast.success('Channel Connected', { description: `${connectingChannel.name} has been connected successfully.` })
    }, 1500)
  }

  const handleDisconnect = (id: string) => {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, connected: false, status: 'offline' }
          : c
      )
    )
    toast.success('Channel Disconnected', { description: 'The channel has been disconnected.' })
  }

  const getStatusDot = (channel: Channel) => {
    if (channel.connected) {
      return <div className="w-2 h-2 rounded-full bg-hermes-success animate-pulse-dot" />
    }
    if (channel.status === 'error') {
      return <div className="w-2 h-2 rounded-full bg-hermes-error animate-pulse-dot" />
    }
    return <div className="w-2 h-2 rounded-full bg-muted-foreground" />
  }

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
                    <div className="w-10 h-10 rounded-lg bg-hermes-bg/50 flex items-center justify-center text-lg relative">
                      {CHANNEL_ICONS[channel.type]}
                      <div className="absolute -top-0.5 -right-0.5">
                        {getStatusDot(channel)}
                      </div>
                    </div>
                    <div>
                      <CardTitle className="text-sm text-hermes-cornsilk">{channel.name}</CardTitle>
                      <CardDescription className="text-[10px] capitalize">{channel.type} Channel</CardDescription>
                    </div>
                  </div>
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
                  {channel.connected ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] text-hermes-error hover:text-hermes-error"
                      onClick={() => handleDisconnect(channel.id)}
                    >
                      <WifiOff className="w-3 h-3 mr-1" /> Disconnect
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] text-hermes-success hover:text-hermes-success"
                      onClick={() => openConnectDialog(channel)}
                    >
                      <Link2 className="w-3 h-3 mr-1" /> Connect
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Connect Channel Dialog */}
      <Dialog open={connectDialogOpen} onOpenChange={setConnectDialogOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-md">
          <AnimatePresence>
            {connectingChannel && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <DialogHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-hermes-bg border border-hermes-border flex items-center justify-center text-lg">
                      {CHANNEL_ICONS[connectingChannel.type]}
                    </div>
                    <div>
                      <DialogTitle className="text-hermes-gold">Connect {connectingChannel.name}</DialogTitle>
                      <DialogDescription className="text-muted-foreground">
                        Enter your {connectingChannel.type} configuration
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>

                <div className="mt-4 space-y-3">
                  {(CHANNEL_FIELDS[connectingChannel.type] || []).map((field) => (
                    <div key={field.key}>
                      <label className="text-xs text-muted-foreground mb-1 block flex items-center gap-1">
                        {field.key === 'botToken' || field.key === 'serverId' ? (
                          <Key className="w-3 h-3" />
                        ) : (
                          <Globe className="w-3 h-3" />
                        )}
                        {field.label}
                      </label>
                      <Input
                        value={formValues[field.key] || ''}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        type={field.key === 'botToken' ? 'password' : 'text'}
                        className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                      />
                    </div>
                  ))}
                </div>

                <DialogFooter className="mt-4">
                  <Button
                    onClick={handleConnect}
                    className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold"
                    disabled={isConnecting}
                  >
                    {isConnecting ? (
                      <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Connecting...</>
                    ) : (
                      <><Link2 className="w-4 h-4 mr-1" /> Connect</>
                    )}
                  </Button>
                </DialogFooter>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  )
}

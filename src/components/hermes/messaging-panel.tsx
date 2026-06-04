'use client'

import { useState, useMemo } from 'react'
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
  Search,
  Plus,
  RefreshCw,
  Phone,
  Gamepad2,
  Hash,
  Shield,
  Mail,
  Activity,
  Clock,
  Radio,
  X,
  ArrowRight,
  AlertTriangle,
  Zap,
  Eye,
  Copy,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'

// ─── Types ───────────────────────────────────────────────────────────

interface ChannelMessage {
  id: string
  sender: string
  content: string
  timestamp: string
  isFromBot?: boolean
}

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
  lastActivity?: string
  messages?: ChannelMessage[]
  errorMessage?: string
  config?: Record<string, string>
}

type FilterTab = 'all' | 'connected' | 'disconnected' | 'error'

// ─── Mock Data ───────────────────────────────────────────────────────

const MOCK_MESSAGES: Record<string, ChannelMessage[]> = {
  '1': [
    { id: 'm1', sender: 'user_alice', content: 'Hey Hermes, can you summarize the latest report?', timestamp: '2 min ago', isFromBot: false },
    { id: 'm2', sender: 'Hermes', content: 'Sure! Here\'s a quick summary of the Q4 report...', timestamp: '1 min ago', isFromBot: true },
    { id: 'm3', sender: 'user_alice', content: 'Perfect, thanks!', timestamp: '30s ago', isFromBot: false },
  ],
  '2': [
    { id: 'm4', sender: 'dev_bob', content: 'Hermes, check the build status', timestamp: '5 min ago', isFromBot: false },
    { id: 'm5', sender: 'Hermes', content: 'Build #847 passed ✅ All 142 tests successful.', timestamp: '4 min ago', isFromBot: true },
  ],
  '3': [
    { id: 'm6', sender: 'team_lead', content: 'Can someone update the docs?', timestamp: '1h ago', isFromBot: false },
  ],
}

const MOCK_CHANNELS: Channel[] = [
  {
    id: '1', name: 'Telegram Bot', type: 'telegram', connected: true, status: 'online',
    description: 'Main Telegram bot for direct messages',
    webhookUrl: 'https://api.telegram.org/bot***', botToken: '***hidden***',
    lastActivity: '30s ago',
    messages: MOCK_MESSAGES['1'],
    config: { parseMode: 'Markdown', rateLimit: '30/min', timeout: '30s' },
  },
  {
    id: '2', name: 'Discord Server', type: 'discord', connected: true, status: 'online',
    description: 'Hermes AI assistant in Discord channels',
    webhookUrl: 'https://discord.com/api/webhooks/***', serverId: '123456789',
    lastActivity: '4 min ago',
    messages: MOCK_MESSAGES['2'],
    config: { prefix: '!', embedEnabled: 'true', maxMessageLength: '2000' },
  },
  {
    id: '3', name: 'Slack Workspace', type: 'slack', connected: false, status: 'offline',
    description: 'Slack integration for team collaboration',
    lastActivity: '2h ago',
    messages: MOCK_MESSAGES['3'],
    config: { channelMapping: 'general→support', threadReplies: 'true' },
  },
  {
    id: '4', name: 'WhatsApp', type: 'whatsapp', connected: false, status: 'offline',
    description: 'WhatsApp Business API integration',
    lastActivity: '1d ago',
    config: { businessAccount: 'AC-84729', templateMessages: '3' },
  },
  {
    id: '5', name: 'Signal', type: 'signal', connected: false, status: 'offline',
    description: 'Signal messaging gateway (experimental)',
    lastActivity: '3d ago',
    config: { serverUrl: 'http://localhost:8080', encryption: 'end-to-end' },
  },
  {
    id: '6', name: 'Email Gateway', type: 'email', connected: false, status: 'error',
    description: 'Send and receive emails via SMTP/IMAP',
    lastActivity: '12h ago',
    errorMessage: 'SMTP connection refused — authentication failed',
    config: { smtpHost: 'smtp.gmail.com', imapHost: 'imap.gmail.com', port: '587' },
  },
  {
    id: '7', name: 'Telegram Alerts', type: 'telegram', connected: true, status: 'online',
    description: 'Dedicated alert channel for critical notifications',
    webhookUrl: 'https://api.telegram.org/bot***', botToken: '***hidden***',
    lastActivity: '15 min ago',
    messages: [
      { id: 'ma1', sender: 'Hermes', content: '⚠️ Server CPU usage exceeded 90% threshold', timestamp: '15 min ago', isFromBot: true },
      { id: 'ma2', sender: 'Hermes', content: '✅ Server CPU returned to normal levels', timestamp: '10 min ago', isFromBot: true },
    ],
    config: { parseMode: 'HTML', alertLevel: 'critical', rateLimit: '60/min' },
  },
  {
    id: '8', name: 'Discord Dev', type: 'discord', connected: false, status: 'error',
    description: 'Development Discord server for testing',
    lastActivity: '6h ago',
    errorMessage: 'Invalid bot token — please reconnect',
    config: { prefix: '?', testMode: 'true', logLevel: 'debug' },
  },
]

// ─── Channel Type Config ─────────────────────────────────────────────

const CHANNEL_TYPE_CONFIG: Record<string, {
  icon: React.ReactNode
  color: string
  bgColor: string
  borderColor: string
  label: string
}> = {
  telegram: {
    icon: <Phone className="w-5 h-5" />,
    color: 'text-sky-400',
    bgColor: 'bg-sky-500/15',
    borderColor: 'border-sky-500/25',
    label: 'Telegram',
  },
  discord: {
    icon: <Gamepad2 className="w-5 h-5" />,
    color: 'text-violet-400',
    bgColor: 'bg-violet-500/15',
    borderColor: 'border-violet-500/25',
    label: 'Discord',
  },
  slack: {
    icon: <Hash className="w-5 h-5" />,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/15',
    borderColor: 'border-pink-500/25',
    label: 'Slack',
  },
  whatsapp: {
    icon: <MessageCircle className="w-5 h-5" />,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/15',
    borderColor: 'border-emerald-500/25',
    label: 'WhatsApp',
  },
  signal: {
    icon: <Shield className="w-5 h-5" />,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/15',
    borderColor: 'border-blue-500/25',
    label: 'Signal',
  },
  email: {
    icon: <Mail className="w-5 h-5" />,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/15',
    borderColor: 'border-amber-500/25',
    label: 'Email',
  },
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

// ─── Component ───────────────────────────────────────────────────────

export function MessagingPanel() {
  const [channels, setChannels] = useState<Channel[]>(MOCK_CHANNELS)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all')
  const [connectDialogOpen, setConnectDialogOpen] = useState(false)
  const [connectingChannel, setConnectingChannel] = useState<Channel | null>(null)
  const [formValues, setFormValues] = useState<Record<string, string>>({})
  const [isConnecting, setIsConnecting] = useState(false)
  const [detailChannel, setDetailChannel] = useState<Channel | null>(null)
  const [addChannelOpen, setAddChannelOpen] = useState(false)
  const [newChannelType, setNewChannelType] = useState<string>('')
  const [newChannelName, setNewChannelName] = useState('')
  const [reconnectingIds, setReconnectingIds] = useState<Set<string>>(new Set())

  // ─── Computed Values ─────────────────────────────────────────────

  const filteredChannels = useMemo(() => {
    let result = channels

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
    }

    // Tab filter
    if (activeFilter === 'connected') {
      result = result.filter((c) => c.connected)
    } else if (activeFilter === 'disconnected') {
      result = result.filter((c) => !c.connected && c.status !== 'error')
    } else if (activeFilter === 'error') {
      result = result.filter((c) => c.status === 'error')
    }

    return result
  }, [channels, searchQuery, activeFilter])

  const totalCount = channels.length
  const connectedCount = channels.filter((c) => c.connected).length
  const disconnectedCount = channels.filter((c) => !c.connected && c.status !== 'error').length
  const errorCount = channels.filter((c) => c.status === 'error').length

  const lastActivityOverall = useMemo(() => {
    const activeChannels = channels.filter((c) => c.lastActivity)
    if (activeChannels.length === 0) return 'N/A'
    // Just return the most recent
    return activeChannels[0]?.lastActivity || 'N/A'
  }, [channels])

  // ─── Handlers ───────────────────────────────────────────────────

  const openConnectDialog = (channel: Channel) => {
    setConnectingChannel(channel)
    setFormValues({})
    setConnectDialogOpen(true)
  }

  const handleConnect = () => {
    if (!connectingChannel) return
    setIsConnecting(true)

    setTimeout(() => {
      setChannels((prev) =>
        prev.map((c) =>
          c.id === connectingChannel.id
            ? { ...c, connected: true, status: 'online', lastActivity: 'just now', errorMessage: undefined }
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
          ? { ...c, connected: false, status: 'offline' as const }
          : c
      )
    )
    toast.success('Channel Disconnected', { description: 'The channel has been disconnected.' })
  }

  const handleReconnect = (id: string) => {
    setReconnectingIds((prev) => new Set(prev).add(id))
    setTimeout(() => {
      setChannels((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, connected: true, status: 'online' as const, lastActivity: 'just now', errorMessage: undefined }
            : c
        )
      )
      setReconnectingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      const ch = channels.find((c) => c.id === id)
      toast.success('Channel Reconnected', { description: `${ch?.name || 'Channel'} is back online.` })
    }, 2000)
  }

  const handleAddChannel = () => {
    if (!newChannelType || !newChannelName.trim()) return
    const typeConfig = CHANNEL_TYPE_CONFIG[newChannelType]
    const newChannel: Channel = {
      id: String(Date.now()),
      name: newChannelName.trim(),
      type: newChannelType as Channel['type'],
      connected: false,
      status: 'offline',
      description: `New ${typeConfig?.label || newChannelType} channel`,
      lastActivity: undefined,
      config: {},
    }
    setChannels((prev) => [...prev, newChannel])
    setAddChannelOpen(false)
    setNewChannelType('')
    setNewChannelName('')
    toast.success('Channel Added', { description: `${newChannel.name} has been added. Connect it to start messaging.` })
  }

  const handleCopyConfig = (key: string, value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied', { description: `${key} copied to clipboard` })
  }

  // ─── Status Indicator ───────────────────────────────────────────

  const getStatusIndicator = (channel: Channel) => {
    if (channel.connected) {
      return (
        <div className="relative flex items-center justify-center">
          <div className="absolute w-4 h-4 rounded-full bg-hermes-success/30 animate-ping" />
          <div className="absolute w-3 h-3 rounded-full bg-hermes-success/50 animate-pulse" />
          <div className="relative w-2 h-2 rounded-full bg-hermes-success" />
        </div>
      )
    }
    if (channel.status === 'error') {
      return (
        <div className="relative flex items-center justify-center">
          <div className="absolute w-4 h-4 rounded-full bg-hermes-error/30 animate-ping" />
          <div className="absolute w-3 h-3 rounded-full bg-hermes-error/50 animate-pulse" />
          <div className="relative w-2 h-2 rounded-full bg-hermes-error" />
        </div>
      )
    }
    return (
      <div className="relative flex items-center justify-center">
        <div className="w-2 h-2 rounded-full bg-gray-500" />
      </div>
    )
  }

  const getStatusBadge = (channel: Channel) => {
    if (channel.connected) {
      return (
        <Badge variant="outline" className="text-[11px] border-hermes-success/30 text-hermes-success bg-hermes-success/10">
          <Wifi className="w-3 h-3 mr-1" /> Connected
        </Badge>
      )
    }
    if (channel.status === 'error') {
      return (
        <Badge variant="outline" className="text-[11px] border-hermes-error/30 text-hermes-error bg-hermes-error/10">
          <AlertTriangle className="w-3 h-3 mr-1" /> Error
        </Badge>
      )
    }
    return (
      <Badge variant="outline" className="text-[11px] border-hermes-border text-gray-400 bg-gray-500/10">
        <WifiOff className="w-3 h-3 mr-1" /> Disconnected
      </Badge>
    )
  }

  // ─── Filter Tab Config ──────────────────────────────────────────

  const filterTabs: { value: FilterTab; label: string; count: number; icon: React.ReactNode; activeColor: string }[] = [
    { value: 'all', label: 'All', count: totalCount, icon: <Radio className="w-3.5 h-3.5" />, activeColor: 'data-[state=active]:text-hermes-gold' },
    { value: 'connected', label: 'Connected', count: connectedCount, icon: <Wifi className="w-3.5 h-3.5" />, activeColor: 'data-[state=active]:text-hermes-success' },
    { value: 'disconnected', label: 'Offline', count: disconnectedCount, icon: <WifiOff className="w-3.5 h-3.5" />, activeColor: 'data-[state=active]:text-gray-400' },
    { value: 'error', label: 'Error', count: errorCount, icon: <AlertTriangle className="w-3.5 h-3.5" />, activeColor: 'data-[state=active]:text-hermes-error' },
  ]

  // ─── Render ─────────────────────────────────────────────────────

  return (
    <div className="h-full flex flex-col p-4 gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-hermes-gold">Messaging</h2>
        <Button
          onClick={() => setAddChannelOpen(true)}
          size="sm"
          className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8 text-xs press-effect transition-all duration-200 shadow-md shadow-hermes-gold/20"
        >
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Channel
        </Button>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2.5 rounded-lg border border-hermes-border bg-hermes-surface">
          <div className="flex items-center gap-1.5 mb-1">
            <Radio className="w-3.5 h-3.5 text-hermes-gold" />
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider">Total</span>
          </div>
          <div className="text-xl font-bold text-hermes-cornsilk">{totalCount}</div>
        </div>
        <div className="p-2.5 rounded-lg border border-hermes-border bg-hermes-surface">
          <div className="flex items-center gap-1.5 mb-1">
            <Wifi className="w-3.5 h-3.5 text-hermes-success" />
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider">Connected</span>
          </div>
          <div className="text-xl font-bold text-hermes-success">{connectedCount}</div>
        </div>
        <div className="p-2.5 rounded-lg border border-hermes-border bg-hermes-surface">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="w-3.5 h-3.5 text-hermes-teal" />
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider">Last Active</span>
          </div>
          <div className="text-sm font-semibold text-hermes-teal">{lastActivityOverall}</div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search channels by name, type, or description..."
          className="pl-9 bg-hermes-surface border-hermes-border text-hermes-cornsilk placeholder:text-gray-500 h-8 text-sm"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-cornsilk"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <Tabs value={activeFilter} onValueChange={(v) => setActiveFilter(v as FilterTab)}>
        <TabsList className="bg-hermes-surface border border-hermes-border h-8 p-0.5">
          {filterTabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className={`h-7 text-[11px] px-2 gap-1 ${tab.activeColor} data-[state=active]:bg-hermes-bg`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="text-[10px] font-bold ml-0.5 opacity-80">{tab.count}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Channel List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 min-h-0">
        <AnimatePresence mode="popLayout">
          {filteredChannels.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-hermes-surface border border-hermes-border flex items-center justify-center mb-3">
                <MessageCircle className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-1">No channels found</p>
              {searchQuery ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-hermes-gold text-xs h-7"
                  onClick={() => setSearchQuery('')}
                >
                  Clear Search
                </Button>
              ) : activeFilter !== 'all' ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-hermes-gold text-xs h-7"
                  onClick={() => setActiveFilter('all')}
                >
                  Show All Channels
                </Button>
              ) : null}
            </motion.div>
          ) : (
            filteredChannels.map((channel) => {
              const typeConfig = CHANNEL_TYPE_CONFIG[channel.type]
              const isReconnecting = reconnectingIds.has(channel.id)

              return (
                <motion.div
                  key={channel.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card
                    className={`bg-hermes-surface border-hermes-border hover-lift hover-glow press-effect cursor-pointer transition-all ${
                      channel.connected ? 'ring-1 ring-hermes-success/10' : ''
                    } ${channel.status === 'error' ? 'ring-1 ring-hermes-error/15' : ''}`}
                    onClick={() => setDetailChannel(channel)}
                  >
                    <CardContent className="p-3.5">
                      {/* Top row: icon + name + status */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className={`relative w-10 h-10 rounded-lg ${typeConfig?.bgColor || 'bg-hermes-bg/50'} border ${typeConfig?.borderColor || 'border-hermes-border'} flex items-center justify-center ${typeConfig?.color || 'text-hermes-cornsilk'}`}>
                            {typeConfig?.icon || <MessageCircle className="w-5 h-5" />}
                            <div className="absolute -top-1 -right-1">
                              {getStatusIndicator(channel)}
                            </div>
                          </div>
                          <div>
                            <CardTitle className="text-sm font-bold text-hermes-cornsilk">{channel.name}</CardTitle>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-muted-foreground capitalize flex items-center gap-1">
                                {(() => {
                                  const tc = CHANNEL_TYPE_CONFIG[channel.type]
                                  return tc ? <span className={tc.color}>{tc.label}</span> : channel.type
                                })()}
                              </span>
                              {channel.lastActivity && (
                                <>
                                  <span className="text-[11px] text-muted-foreground">·</span>
                                  <span className="text-[11px] text-muted-foreground flex items-center gap-0.5">
                                    <Clock className="w-2.5 h-2.5" /> {channel.lastActivity}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        {getStatusBadge(channel)}
                        {channel.messages && channel.messages.length > 0 && (
                          <Badge variant="outline" className="text-[9px] border-hermes-gold/30 text-hermes-gold bg-hermes-gold/10 ml-1">
                            {channel.messages.length}
                          </Badge>
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{channel.description}</p>

                      {/* Error message */}
                      {channel.status === 'error' && channel.errorMessage && (
                        <div className="flex items-start gap-1.5 mb-2 p-1.5 rounded bg-hermes-error/10 border border-hermes-error/20">
                          <AlertTriangle className="w-3 h-3 text-hermes-error mt-0.5 shrink-0" />
                          <span className="text-[11px] text-hermes-error leading-relaxed">{channel.errorMessage}</span>
                        </div>
                      )}

                      {/* Message preview for connected channels */}
                      {channel.messages && channel.messages.length > 0 && (
                        <div className="mb-2.5 rounded-md bg-hermes-bg/60 border border-hermes-border/50 overflow-hidden">
                          <div className="px-2 py-1 border-b border-hermes-border/30 flex items-center gap-1">
                            <Activity className="w-2.5 h-2.5 text-hermes-teal" />
                            <span className="text-[9px] text-hermes-teal uppercase tracking-wider font-medium">Recent Messages</span>
                          </div>
                          <div className="p-1.5 space-y-1">
                            {channel.messages.slice(-3).map((msg) => (
                              <div key={msg.id} className="flex items-start gap-1.5">
                                <span className={`text-[9px] font-medium mt-0.5 shrink-0 ${msg.isFromBot ? 'text-hermes-gold' : 'text-hermes-teal'}`}>
                                  {msg.isFromBot ? '⟐' : '›'}
                                </span>
                                <div className="min-w-0">
                                  <span className={`text-[9px] font-medium ${msg.isFromBot ? 'text-hermes-gold/80' : 'text-hermes-cornsilk/70'}`}>
                                    {msg.sender}
                                  </span>
                                  <p className="text-[10px] text-muted-foreground/70 leading-tight truncate">{msg.content}</p>
                                </div>
                                <span className="text-[8px] text-muted-foreground/50 ml-auto shrink-0 mt-0.5">{msg.timestamp}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {channel.connected ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 text-[11px] text-hermes-error/80 hover:text-hermes-error px-2 border border-transparent hover:border-hermes-error/20"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDisconnect(channel.id)
                              }}
                            >
                              <WifiOff className="w-3 h-3 mr-1" /> Disconnect
                            </Button>
                          ) : (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 text-[11px] text-hermes-success/80 hover:text-hermes-success px-2 border border-transparent hover:border-hermes-success/20"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openConnectDialog(channel)
                                }}
                              >
                                <Link2 className="w-3 h-3 mr-1" /> Connect
                              </Button>
                              {(channel.status === 'error' || !channel.connected) && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-[10px] text-hermes-teal hover:text-hermes-teal px-2 border border-hermes-teal/30 hover:border-hermes-teal/50 bg-hermes-teal/5 hover:bg-hermes-teal/10 cursor-pointer transition-all duration-200"
                                  disabled={isReconnecting}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleReconnect(channel.id)
                                  }}
                                >
                                  {isReconnecting ? (
                                    <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Reconnecting</>
                                  ) : (
                                    <><RefreshCw className="w-3 h-3 mr-1" /> Reconnect</>
                                  )}
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-[11px] text-hermes-cornsilk/70 hover:text-hermes-cornsilk px-2"
                          onClick={(e) => {
                            e.stopPropagation()
                            setDetailChannel(channel)
                          }}
                        >
                          <Eye className="w-3 h-3 mr-1" /> <span className="text-hermes-cornsilk">Details</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })
          )}
        </AnimatePresence>
      </div>

      {/* ─── Connect Channel Dialog ─────────────────────────────── */}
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
                    <div className={`w-10 h-10 rounded-lg ${CHANNEL_TYPE_CONFIG[connectingChannel.type]?.bgColor || 'bg-hermes-bg'} border ${CHANNEL_TYPE_CONFIG[connectingChannel.type]?.borderColor || 'border-hermes-border'} flex items-center justify-center ${CHANNEL_TYPE_CONFIG[connectingChannel.type]?.color || 'text-hermes-cornsilk'}`}>
                      {CHANNEL_TYPE_CONFIG[connectingChannel.type]?.icon || <MessageCircle className="w-5 h-5" />}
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
                    className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold press-effect"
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

      {/* ─── Add Channel Dialog ──────────────────────────────────── */}
      <Dialog open={addChannelOpen} onOpenChange={setAddChannelOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-hermes-gold flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add New Channel
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Select a messaging platform and configure your new channel.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            {/* Channel type grid */}
            <div>
              <label className="text-xs text-muted-foreground mb-2 block">Platform Type</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(CHANNEL_TYPE_CONFIG).map(([type, config]) => (
                  <button
                    key={type}
                    onClick={() => setNewChannelType(type)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all press-effect ${
                      newChannelType === type
                        ? `${config.bgColor} ${config.borderColor} ${config.color} ring-1 ring-hermes-gold/30`
                        : 'border-hermes-border bg-hermes-bg/50 text-muted-foreground hover:border-hermes-border/80 hover:text-hermes-cornsilk'
                    }`}
                  >
                    {config.icon}
                    <span className="text-[10px] font-medium">{config.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Channel name */}
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Channel Name</label>
              <Input
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="e.g., My Telegram Bot"
                className="bg-hermes-bg border-hermes-border text-hermes-cornsilk placeholder:text-gray-500"
              />
            </div>
          </div>

          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="ghost"
              onClick={() => setAddChannelOpen(false)}
              className="text-muted-foreground hover:text-hermes-cornsilk"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddChannel}
              className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold press-effect"
              disabled={!newChannelType || !newChannelName.trim()}
            >
              <Plus className="w-4 h-4 mr-1" /> Add Channel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Channel Detail Dialog ───────────────────────────────── */}
      <Dialog open={!!detailChannel} onOpenChange={(open) => { if (!open) setDetailChannel(null) }}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
          {detailChannel && (() => {
            const tc = CHANNEL_TYPE_CONFIG[detailChannel.type]
            return (
              <div className="flex flex-col min-h-0 overflow-hidden">
                {/* Header */}
                <DialogHeader>
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg ${tc?.bgColor || 'bg-hermes-bg/50'} border ${tc?.borderColor || 'border-hermes-border'} flex items-center justify-center ${tc?.color || 'text-hermes-cornsilk'}`}>
                      {tc?.icon || <MessageCircle className="w-6 h-6" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <DialogTitle className="text-hermes-gold text-base">{detailChannel.name}</DialogTitle>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusBadge(detailChannel)}
                        <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground capitalize">
                          {detailChannel.type}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center">
                      {getStatusIndicator(detailChannel)}
                    </div>
                  </div>
                </DialogHeader>

                {/* Scrollable content */}
                <div className="mt-4 overflow-y-auto custom-scrollbar flex-1 min-h-0 pr-1 space-y-4">
                  {/* Description */}
                  <div>
                    <h4 className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5">Description</h4>
                    <p className="text-sm text-muted-foreground/50 leading-relaxed">{detailChannel.description}</p>
                  </div>

                  {/* Error */}
                  {detailChannel.status === 'error' && detailChannel.errorMessage && (
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-hermes-error/10 border border-hermes-error/20">
                      <AlertTriangle className="w-4 h-4 text-hermes-error mt-0.5 shrink-0" />
                      <div>
                        <span className="text-xs font-medium text-hermes-error">Error Details</span>
                        <p className="text-xs text-hermes-error/80 mt-0.5">{detailChannel.errorMessage}</p>
                      </div>
                    </div>
                  )}

                  {/* Activity stats */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 rounded-md bg-hermes-bg/50 border border-hermes-border/50 text-center">
                      <div className="text-[9px] text-muted-foreground uppercase">Status</div>
                      <div className={`text-xs font-bold mt-0.5 ${detailChannel.connected ? 'text-hermes-success' : detailChannel.status === 'error' ? 'text-hermes-error' : 'text-gray-400'}`}>
                        {detailChannel.connected ? 'Online' : detailChannel.status === 'error' ? 'Error' : 'Offline'}
                      </div>
                    </div>
                    <div className="p-2 rounded-md bg-hermes-bg/50 border border-hermes-border/50 text-center">
                      <div className="text-[9px] text-muted-foreground uppercase">Last Active</div>
                      <div className="text-xs font-bold text-hermes-teal mt-0.5">{detailChannel.lastActivity || 'N/A'}</div>
                    </div>
                    <div className="p-2 rounded-md bg-hermes-bg/50 border border-hermes-border/50 text-center">
                      <div className="text-[9px] text-muted-foreground uppercase">Messages</div>
                      <div className="text-xs font-bold text-hermes-gold mt-0.5">{detailChannel.messages?.length || 0}</div>
                    </div>
                  </div>

                  {/* Message History */}
                  {detailChannel.messages && detailChannel.messages.length > 0 && (
                    <div>
                      <h4 className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <MessageCircle className="w-3 h-3 text-hermes-teal" />
                        Message History
                      </h4>
                      <div className="space-y-1.5">
                        {detailChannel.messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`p-2 rounded-md border text-xs ${
                              msg.isFromBot
                                ? 'bg-hermes-gold/5 border-hermes-gold/20'
                                : 'bg-hermes-bg/50 border-hermes-border/50'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-0.5">
                              <span className={`font-medium ${msg.isFromBot ? 'text-hermes-gold' : 'text-hermes-cornsilk'}`}>
                                {msg.sender}
                              </span>
                              <span className="text-[9px] text-muted-foreground">{msg.timestamp}</span>
                            </div>
                            <p className="text-muted-foreground/80 leading-relaxed">{msg.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Configuration */}
                  {(detailChannel.config && Object.keys(detailChannel.config).length > 0) && (
                    <div>
                      <h4 className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Settings className="w-3 h-3 text-hermes-gold" />
                        Configuration
                      </h4>
                      <div className="space-y-1">
                        {Object.entries(detailChannel.config).map(([key, value]) => (
                          <div
                            key={key}
                            className="flex items-center justify-between p-2 rounded-md bg-hermes-bg/50 border border-hermes-border/50 group"
                          >
                            <div>
                              <span className="text-[10px] text-muted-foreground">{key}</span>
                              <div className="text-xs text-muted-foreground/80">{value}</div>
                            </div>
                            <button
                              onClick={() => handleCopyConfig(key, value)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-hermes-gold"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Connection Config (webhook, botToken etc) */}
                  {(detailChannel.webhookUrl || detailChannel.botToken || detailChannel.serverId) && (
                    <div>
                      <h4 className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Key className="w-3 h-3 text-hermes-amber" />
                        Connection Details
                      </h4>
                      <div className="space-y-1">
                        {detailChannel.webhookUrl && (
                          <div className="flex items-center justify-between p-2 rounded-md bg-hermes-bg/50 border border-hermes-border/50 group">
                            <div>
                              <span className="text-[10px] text-muted-foreground">Webhook URL</span>
                              <div className="text-xs text-muted-foreground/80 font-mono">{detailChannel.webhookUrl}</div>
                            </div>
                            <button
                              onClick={() => handleCopyConfig('Webhook URL', detailChannel.webhookUrl!)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-hermes-gold"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        {detailChannel.botToken && (
                          <div className="flex items-center justify-between p-2 rounded-md bg-hermes-bg/50 border border-hermes-border/50 group">
                            <div>
                              <span className="text-[10px] text-muted-foreground">Bot Token</span>
                              <div className="text-xs text-muted-foreground/80 font-mono">•••••••••</div>
                            </div>
                            <button
                              onClick={() => handleCopyConfig('Bot Token', detailChannel.botToken!)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-hermes-gold"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        {detailChannel.serverId && (
                          <div className="flex items-center justify-between p-2 rounded-md bg-hermes-bg/50 border border-hermes-border/50 group">
                            <div>
                              <span className="text-[10px] text-muted-foreground">Server ID</span>
                              <div className="text-xs text-muted-foreground/80 font-mono">{detailChannel.serverId}</div>
                            </div>
                            <button
                              onClick={() => handleCopyConfig('Server ID', detailChannel.serverId!)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-hermes-gold"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer actions */}
                <DialogFooter className="mt-4 pt-3 border-t border-hermes-border/50 gap-2">
                  {detailChannel.connected ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-hermes-error hover:text-hermes-error border border-hermes-error/20 hover:border-hermes-error/40"
                      onClick={() => {
                        handleDisconnect(detailChannel.id)
                        setDetailChannel(null)
                      }}
                    >
                      <WifiOff className="w-4 h-4 mr-1" /> Disconnect
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-hermes-success hover:text-hermes-success border border-hermes-success/20 hover:border-hermes-success/40"
                        onClick={() => {
                          openConnectDialog(detailChannel)
                          setDetailChannel(null)
                        }}
                      >
                        <Link2 className="w-4 h-4 mr-1" /> Connect
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-hermes-teal hover:text-hermes-teal border border-hermes-teal/20 hover:border-hermes-teal/40"
                        disabled={reconnectingIds.has(detailChannel.id)}
                        onClick={() => {
                          handleReconnect(detailChannel.id)
                          setDetailChannel(null)
                        }}
                      >
                        {reconnectingIds.has(detailChannel.id) ? (
                          <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Reconnecting</>
                        ) : (
                          <><RefreshCw className="w-4 h-4 mr-1" /> Reconnect</>
                        )}
                      </Button>
                    </>
                  )}
                </DialogFooter>
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>
    </div>
  )
}

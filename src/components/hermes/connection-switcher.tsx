// @ts-nocheck
'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap,
  Globe,
  ChevronDown,
  Wifi,
  WifiOff,
  Loader2,
  MessageSquare,
  Clock,
  ArrowRightLeft,
  History,
  ExternalLink,
} from 'lucide-react'
import { useAppStore, type ConnectionProvider, type ConnectionStatus } from '@/lib/store'
import { useI18n } from '@/lib/i18n'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Separator } from '@/components/ui/separator'

function formatRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

function StatusDot({ connected, isConnecting }: { connected: boolean; isConnecting: boolean }) {
  if (isConnecting) {
    return (
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hermes-warning opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-hermes-warning" />
      </span>
    )
  }
  if (connected) {
    return (
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hermes-success opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-hermes-success" />
      </span>
    )
  }
  return <span className="inline-flex rounded-full h-2.5 w-2.5 bg-muted-foreground/50" />
}

function ProviderCard({
  provider,
  status,
  isActive,
  isConnecting,
  onSwitch,
  onLoadHistory,
  sidebarExpanded,
}: {
  provider: ConnectionProvider
  status: ConnectionStatus
  isActive: boolean
  isConnecting: boolean
  onSwitch: () => void
  onLoadHistory: () => void
  sidebarExpanded: boolean
}) {
  const { t } = useI18n()
  const isHermes = provider === 'hermes'
  const Icon = isHermes ? Zap : Globe
  const accentColor = isHermes ? 'hermes-gold' : 'hermes-teal'
  const gradientFrom = isHermes ? 'from-hermes-gold' : 'from-hermes-teal'
  const gradientTo = isHermes ? 'to-hermes-bronze' : 'to-cyan-700'

  return (
    <motion.div
      className={`
        relative rounded-lg p-2.5 cursor-pointer transition-all duration-200
        hover-lift hover-glow
        ${isActive
          ? `bg-${accentColor}/10 border border-${accentColor}/30`
          : 'border border-transparent hover:bg-hermes-surface/50'
        }
      `}
      onClick={onSwitch}
      whileTap={{ scale: 0.98 }}
      layout
    >
      <div className="flex items-center gap-2.5">
        {/* Provider icon */}
        <div className={`
          w-8 h-8 rounded-lg bg-gradient-to-br ${gradientFrom} ${gradientTo}
          flex items-center justify-center flex-shrink-0
          ${isActive ? 'shadow-md shadow-' + accentColor + '/20' : ''}
        `}>
          <Icon className="w-4 h-4 text-white" />
        </div>

        {/* Provider info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-hermes-cornsilk truncate">
              {status.name}
            </span>
            <StatusDot connected={status.connected} isConnecting={isConnecting} />
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            {isConnecting ? (
              <span className="flex items-center gap-1 text-[10px] text-hermes-warning">
                <Loader2 className="w-2.5 h-2.5 animate-spin" />
                {t('connection.connecting')}
              </span>
            ) : status.connected ? (
              <span className="text-[10px] text-hermes-success">
                {t('connection.connected')}
              </span>
            ) : (
              <span className="text-[10px] text-muted-foreground">
                {t('connection.disconnected')}
              </span>
            )}
            <span className="text-[10px] text-muted-foreground/50">•</span>
            <span className="text-[10px] text-muted-foreground/60">
              {status.history.length} {status.history.length === 1 ? 'conversation' : 'conversations'}
            </span>
          </div>
        </div>

        {/* Active badge */}
        {isActive && (
          <Badge
            className={`
              text-[9px] px-1.5 py-0 h-4 font-semibold badge-bounce
              bg-${accentColor}/20 text-${accentColor} border-${accentColor}/30
            `}
          >
            Active
          </Badge>
        )}
      </div>

      {/* Load History button for disconnected OpenClaw */}
      {!status.connected && !isConnecting && provider === 'openclaw' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-2"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onLoadHistory()
            }}
            className="h-6 text-[10px] w-full border-hermes-teal/30 text-hermes-teal hover:bg-hermes-teal/10 hover:text-hermes-teal gap-1.5"
          >
            <History className="w-3 h-3" />
            {t('connection.loadHistory')}
          </Button>
        </motion.div>
      )}
    </motion.div>
  )
}

function ConversationItem({
  conversation,
  accentColor,
}: {
  conversation: {
    id: string
    title: string
    lastMessage: string
    timestamp: number
    messageCount: number
    model: string
  }
  accentColor: string
}) {
  return (
    <motion.div
      className="flex items-start gap-2 p-2 rounded-lg hover:bg-hermes-surface/60 cursor-pointer transition-colors group"
      whileHover={{ x: 2 }}
      transition={{ duration: 0.15 }}
    >
      <MessageSquare className={`w-3.5 h-3.5 text-${accentColor}/60 flex-shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        <div className="text-xs font-medium text-hermes-cornsilk truncate group-hover:text-hermes-gold transition-colors">
          {conversation.title}
        </div>
        <div className="text-[11px] text-muted-foreground truncate mt-0.5">
          {conversation.lastMessage}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground/60">
            <Clock className="w-2.5 h-2.5" />
            {formatRelativeTime(conversation.timestamp)}
          </span>
          <span className="text-[10px] text-muted-foreground/60">
            {conversation.messageCount} msgs
          </span>
          <span className={`text-[10px] text-${accentColor}/50`}>
            {conversation.model}
          </span>
        </div>
      </div>
      <ExternalLink className="w-3 h-3 text-muted-foreground/0 group-hover:text-muted-foreground/60 transition-colors flex-shrink-0 mt-1" />
    </motion.div>
  )
}

export function ConnectionSwitcher({ sidebarExpanded = true }: { sidebarExpanded?: boolean }) {
  const { activeProvider, connectionStatus, setActiveProvider, updateConnectionStatus, loadHistory } = useAppStore()
  const { t } = useI18n()
  const [connecting, setConnecting] = useState<ConnectionProvider | null>(null)

  const currentStatus = connectionStatus[activeProvider]
  const hermesStatus = connectionStatus.hermes
  const openclawStatus = connectionStatus.openclaw

  const handleSwitch = useCallback(async (provider: ConnectionProvider) => {
    if (provider === activeProvider) return

    const targetStatus = connectionStatus[provider]
    if (!targetStatus.connected) {
      setConnecting(provider)
      // Simulate connection via API
      try {
        await fetch('/api/connections', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider, action: 'connect' }),
        })
      } catch {
        // fallback to local state
      }
      loadHistory(provider)
      setConnecting(null)
    }

    setActiveProvider(provider)
  }, [activeProvider, connectionStatus, loadHistory, setActiveProvider])

  const handleLoadHistory = useCallback(async (provider: ConnectionProvider) => {
    setConnecting(provider)
    try {
      await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, action: 'connect' }),
      })
    } catch {
      // fallback to local state
    }
    loadHistory(provider)
    setConnecting(null)
  }, [loadHistory])

  const handleDisconnect = useCallback(async (provider: ConnectionProvider) => {
    try {
      await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, action: 'disconnect' }),
      })
    } catch {
      // fallback to local state
    }
    updateConnectionStatus(provider, { connected: false, history: [] })
  }, [updateConnectionStatus])

  // Compact mode for collapsed sidebar
  if (!sidebarExpanded) {
    return (
      <TooltipProvider>
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <button className="p-1.5 rounded-lg text-muted-foreground hover:text-hermes-gold hover:bg-hermes-surface/50 transition-colors">
                  <ArrowRightLeft className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
              {t('connection.title')} — {currentStatus.name}
            </TooltipContent>
          </Tooltip>

          <DropdownMenuContent align="start" className="w-72 bg-hermes-surface border-hermes-border">
            <div className="p-2 space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2 px-1">
                {t('connection.title')}
              </div>
              <DropdownMenuItem
                onClick={() => handleSwitch('hermes')}
                className="flex items-center gap-2 p-2 rounded-lg cursor-pointer"
              >
                <div className="w-6 h-6 rounded bg-gradient-to-br from-hermes-gold to-hermes-bronze flex items-center justify-center">
                  <Zap className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs">Hermes</span>
                <StatusDot connected={hermesStatus.connected} isConnecting={false} />
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleSwitch('openclaw')}
                disabled={connecting === 'openclaw'}
                className="flex items-center gap-2 p-2 rounded-lg cursor-pointer"
              >
                <div className="w-6 h-6 rounded bg-gradient-to-br from-hermes-teal to-cyan-700 flex items-center justify-center">
                  <Globe className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs">OpenClaw</span>
                <StatusDot connected={openclawStatus.connected} isConnecting={connecting === 'openclaw'} />
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </TooltipProvider>
    )
  }

  return (
    <DropdownMenu>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 text-xs px-2 text-muted-foreground hover:text-hermes-gold hover:bg-hermes-surface/50 w-full justify-start"
              >
                {activeProvider === 'hermes' ? (
                  <Zap className="w-3.5 h-3.5 text-hermes-gold" />
                ) : (
                  <Globe className="w-3.5 h-3.5 text-hermes-teal" />
                )}
                <span className="flex-1 text-left truncate">
                  {currentStatus.name}
                </span>
                <StatusDot connected={currentStatus.connected} isConnecting={false} />
                <ChevronDown className="w-3 h-3 ml-auto flex-shrink-0" />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
            {t('connection.activeProvider')}: {currentStatus.name}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DropdownMenuContent align="start" className="w-80 bg-hermes-surface border-hermes-border p-0 overflow-hidden">
        {/* Header */}
        <div className="px-3 pt-3 pb-2">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-3.5 h-3.5 text-hermes-gold" />
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              {t('connection.title')}
            </span>
          </div>
        </div>

        <Separator className="bg-hermes-border/50" />

        {/* Provider cards */}
        <div className="p-2 space-y-1">
          <ProviderCard
            provider="hermes"
            status={hermesStatus}
            isActive={activeProvider === 'hermes'}
            isConnecting={connecting === 'hermes'}
            onSwitch={() => handleSwitch('hermes')}
            onLoadHistory={() => handleLoadHistory('hermes')}
            sidebarExpanded={sidebarExpanded}
          />
          <ProviderCard
            provider="openclaw"
            status={openclawStatus}
            isActive={activeProvider === 'openclaw'}
            isConnecting={connecting === 'openclaw'}
            onSwitch={() => handleSwitch('openclaw')}
            onLoadHistory={() => handleLoadHistory('openclaw')}
            sidebarExpanded={sidebarExpanded}
          />
        </div>

        <Separator className="bg-hermes-border/50" />

        {/* Conversation history for active provider */}
        <div className="p-2 max-h-64 overflow-y-auto custom-scrollbar">
          <div className="flex items-center gap-1.5 mb-2 px-1">
            <History className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              {currentStatus.name} — Recent
            </span>
          </div>

          <AnimatePresence mode="popLayout">
            {currentStatus.history.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="py-6 text-center"
              >
                <MessageSquare className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground/60">{t('connection.noHistory')}</p>
                {activeProvider === 'openclaw' && !openclawStatus.connected && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleLoadHistory('openclaw')}
                    className="mt-2 h-6 text-[10px] border-hermes-teal/30 text-hermes-teal hover:bg-hermes-teal/10 gap-1"
                  >
                    <History className="w-3 h-3" />
                    {t('connection.loadHistory')}
                  </Button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-0.5"
              >
                {currentStatus.history.map((conv, index) => (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <ConversationItem
                      conversation={conv}
                      accentColor={activeProvider === 'hermes' ? 'hermes-gold' : 'hermes-teal'}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer with disconnect option for active connected provider */}
        {currentStatus.connected && (
          <>
            <Separator className="bg-hermes-border/50" />
            <div className="p-2">
              <DropdownMenuItem
                onClick={() => handleDisconnect(activeProvider)}
                className="flex items-center gap-2 p-2 rounded-lg text-hermes-error/80 hover:text-hermes-error cursor-pointer text-xs"
              >
                <WifiOff className="w-3.5 h-3.5" />
                {t('btn.disconnect')} {currentStatus.name}
              </DropdownMenuItem>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

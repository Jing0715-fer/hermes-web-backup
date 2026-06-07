'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { useTheme } from 'next-themes'
import { useI18n } from '@/lib/i18n'
import { useMounted } from '@/hooks/use-mounted'
import {
  Wifi,
  WifiOff,
  Cpu,
  Layers,
  Zap,
  Keyboard,
  Loader2,
} from 'lucide-react'

const MODEL_DISPLAY_NAMES: Record<string, string> = {
  'hermes-3-llama-3.1-70b': 'Hermes 3 Llama 3.1 70B',
  'hermes-3-llama-3.1-8b': 'Hermes 3 Llama 3.1 8B',
  'gpt-4o': 'GPT-4o',
  'gpt-4o-mini': 'GPT-4o Mini',
  'claude-3.5-sonnet': 'Claude 3.5 Sonnet',
  'claude-3-haiku': 'Claude 3 Haiku',
  'llama-3.1-405b': 'Llama 3.1 405B',
  'MiniMax-M3': 'MiniMax M3',
  'minimax-cn': 'MiniMax CN',
  'default': 'Default',
}

interface GatewayStatus {
  status: 'connected' | 'disconnected'
  service: string
  host: string
  port: number
  uptime: string | null
  sessionCount: number
  timestamp: number
}

export function StatusBar() {
  const { selectedModel, sessions, isStreaming } = useAppStore()
  const { theme } = useTheme()
  const { t } = useI18n()
  const mounted = useMounted()

  // Real Hermes Gateway status
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatus | null>(null)
  const [gatewayLoading, setGatewayLoading] = useState(true)

  const fetchGatewayStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/gateway-status')
      if (!res.ok) throw new Error('Gateway status fetch failed')
      const data: GatewayStatus = await res.json()
      setGatewayStatus(data)
    } catch {
      setGatewayStatus(null)
    } finally {
      setGatewayLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGatewayStatus()
    const interval = setInterval(fetchGatewayStatus, 30000) // refresh every 30s
    return () => clearInterval(interval)
  }, [fetchGatewayStatus])

  const isConnected = gatewayStatus?.status === 'connected'
  const activeSessions = sessions.length

  return (
    <div
      className="h-7 min-h-[28px] flex items-center justify-between px-3 border-t border-hermes-border bg-hermes-bg select-none"
      style={{ fontSize: '11px' }}
    >
      {/* Left: Hermes Gateway connection status */}
      <div className="flex items-center gap-2">
        {gatewayLoading ? (
          <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
        ) : isConnected ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hermes-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-hermes-success" />
            </span>
            <span className="text-hermes-success font-medium">{t('status.connected')}</span>
            {gatewayStatus?.uptime && mounted && (
              <span className="text-muted-foreground/60 hidden sm:inline">
                · {gatewayStatus.uptime}
              </span>
            )}
          </>
        ) : (
          <>
            <WifiOff className="w-3 h-3 text-hermes-error" />
            <span className="text-hermes-error font-medium">{t('status.disconnected')}</span>
          </>
        )}
        {isStreaming && (
          <span className="ml-2 flex items-center gap-1 text-hermes-gold">
            <Zap className="w-3 h-3 animate-pulse" />
            <span>{t('status.streaming')}</span>
          </span>
        )}
      </div>

      {/* Center: Current model + gateway info + keyboard shortcuts */}
      <div className="flex items-center gap-3 text-hermes-cornsilk/70">
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-hermes-teal" />
          <span>{MODEL_DISPLAY_NAMES[selectedModel] || selectedModel}</span>
        </div>
        {isConnected && gatewayStatus && mounted && (
          <>
            <span className="text-hermes-border">|</span>
            <div className="flex items-center gap-1.5 text-muted-foreground/70">
              <Wifi className="w-3 h-3" />
              <span className="hidden md:inline">Gateway</span>
              <span className="text-[10px]">:{gatewayStatus.port}</span>
              <span className="text-[10px] text-muted-foreground/50">
                ({gatewayStatus.sessionCount} sessions)
              </span>
            </div>
          </>
        )}
        <span className="text-hermes-border">|</span>
        <div className="flex items-center gap-1">
          <Keyboard className="w-3 h-3 text-muted-foreground/50" />
          <span className="text-muted-foreground/50">⌘K</span>
        </div>
      </div>

      {/* Right: Memory usage & sessions & theme */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-hermes-cornsilk/70">
          <Layers className="w-3 h-3" />
          <span>{t('status.sessions', { count: activeSessions, plural: activeSessions !== 1 ? 's' : '' })}</span>
        </div>
        <span className="text-muted-foreground/40 capitalize hidden sm:inline">{theme}</span>
      </div>
    </div>
  )
}

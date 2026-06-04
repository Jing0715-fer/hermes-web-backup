'use client'

import React from 'react'
import { useAppStore } from '@/lib/store'
import { useTheme } from 'next-themes'
import { useI18n } from '@/lib/i18n'
import {
  Wifi,
  WifiOff,
  Cpu,
  Layers,
  Zap,
  Keyboard,
} from 'lucide-react'

const MODEL_DISPLAY_NAMES: Record<string, string> = {
  'hermes-3-llama-3.1-70b': 'Hermes 3 Llama 3.1 70B',
  'hermes-3-llama-3.1-8b': 'Hermes 3 Llama 3.1 8B',
  'gpt-4o': 'GPT-4o',
  'gpt-4o-mini': 'GPT-4o Mini',
  'claude-3.5-sonnet': 'Claude 3.5 Sonnet',
  'claude-3-haiku': 'Claude 3 Haiku',
  'llama-3.1-405b': 'Llama 3.1 405B',
}

export function StatusBar() {
  const { selectedModel, sessions, isStreaming } = useAppStore()
  const { theme } = useTheme()
  const { t } = useI18n()
  const connected = true
  const memoryUsage = 42
  const activeSessions = sessions.length

  return (
    <div
      className="h-7 min-h-[28px] flex items-center justify-between px-3 border-t border-hermes-border bg-hermes-bg select-none"
      style={{ fontSize: '11px' }}
    >
      {/* Left: Connection status */}
      <div className="flex items-center gap-2">
        {connected ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hermes-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-hermes-success" />
            </span>
            <span className="text-hermes-success font-medium">{t('status.connected')}</span>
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

      {/* Center: Current model + keyboard shortcuts hint */}
      <div className="flex items-center gap-3 text-hermes-cornsilk/70">
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-hermes-teal" />
          <span>{MODEL_DISPLAY_NAMES[selectedModel] || selectedModel}</span>
        </div>
        <span className="text-hermes-border">|</span>
        <div className="flex items-center gap-1">
          <Keyboard className="w-3 h-3 text-muted-foreground/50" />
          <span className="text-muted-foreground/50">⌘K</span>
        </div>
      </div>

      {/* Right: Memory usage & sessions & theme */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-hermes-cornsilk/70">
          <div className="w-12 h-1.5 rounded-full bg-hermes-border overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${memoryUsage}%`,
                background: memoryUsage > 80
                  ? '#ef5350'
                  : memoryUsage > 50
                    ? '#ffa726'
                    : '#4dd0e1',
              }}
            />
          </div>
          <span>{memoryUsage}%</span>
        </div>
        <div className="flex items-center gap-1 text-hermes-cornsilk/70">
          <Layers className="w-3 h-3" />
          <span>{t('status.sessions', { count: activeSessions, plural: activeSessions !== 1 ? 's' : '' })}</span>
        </div>
        <span className="text-muted-foreground/40 capitalize hidden sm:inline">{theme}</span>
      </div>
    </div>
  )
}

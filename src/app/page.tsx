'use client'

import { useAppStore, type PanelType } from '@/lib/store'
import { useI18n } from '@/lib/i18n'
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts'
import { Sidebar } from '@/components/hermes/sidebar'
import { ChatPanel } from '@/components/hermes/chat-panel'
import { SessionsPanel } from '@/components/hermes/sessions-panel'
import { FilesPanel } from '@/components/hermes/files-panel'
import { SkillsPanel } from '@/components/hermes/skills-panel'
import { CronPanel } from '@/components/hermes/cron-panel'
import { MemoryPanel } from '@/components/hermes/memory-panel'
import { AgentsPanel } from '@/components/hermes/agents-panel'
import { MessagingPanel } from '@/components/hermes/messaging-panel'
import { ProfilesPanel } from '@/components/hermes/profiles-panel'
import { VoicePanel } from '@/components/hermes/voice-panel'
import { SettingsPanel } from '@/components/hermes/settings-panel'
import { StatusBar } from '@/components/hermes/status-bar'
import { CommandPalette } from '@/components/hermes/command-palette'
import { FilePreviewPanel, getDemoFileContent } from '@/components/hermes/file-preview'
import { ThemeToggle } from '@/components/hermes/theme-toggle'
import { NotificationCenter } from '@/components/hermes/notification-center'
import { PanelErrorBoundary } from '@/components/hermes/panel-error-boundary'
import { WelcomeScreen } from '@/components/hermes/welcome-screen'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, MessageSquare, History, FolderOpen, Sparkles, Clock, Brain, Users, Send, Mic, UserCog, Settings, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState, useCallback, useEffect } from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const PANEL_COMPONENTS: Record<string, React.ComponentType> = {
  chat: () => <PanelErrorBoundary name="Chat"><ChatPanel /></PanelErrorBoundary>,
  sessions: () => <PanelErrorBoundary name="Sessions"><SessionsPanel /></PanelErrorBoundary>,
  files: () => <PanelErrorBoundary name="Files"><FilesPanel /></PanelErrorBoundary>,
  skills: () => <PanelErrorBoundary name="Skills"><SkillsPanel /></PanelErrorBoundary>,
  cron: () => <PanelErrorBoundary name="Cron"><CronPanel /></PanelErrorBoundary>,
  memory: () => <PanelErrorBoundary name="Memory"><MemoryPanel /></PanelErrorBoundary>,
  agents: () => <PanelErrorBoundary name="Agents"><AgentsPanel /></PanelErrorBoundary>,
  messaging: () => <PanelErrorBoundary name="Messaging"><MessagingPanel /></PanelErrorBoundary>,
  voice: () => <PanelErrorBoundary name="Voice"><VoicePanel /></PanelErrorBoundary>,
  profiles: () => <PanelErrorBoundary name="Profiles"><ProfilesPanel /></PanelErrorBoundary>,
  settings: () => <PanelErrorBoundary name="Settings"><SettingsPanel /></PanelErrorBoundary>,
}

const PANEL_LABEL_KEYS: Record<PanelType, string> = {
  chat: 'panel.chat',
  sessions: 'panel.sessions',
  files: 'panel.files',
  skills: 'panel.skills',
  cron: 'panel.cron',
  memory: 'panel.memory',
  agents: 'panel.agents',
  messaging: 'panel.messaging',
  voice: 'panel.voice',
  profiles: 'panel.profiles',
  settings: 'panel.settings',
}

// Build a PANEL_LABELS record that respects the sidebar order
function getOrderedPanelLabels(order: PanelType[], t: (key: string) => string): Record<PanelType, string> {
  const result: Record<PanelType, string> = {} as Record<PanelType, string>
  for (const panelType of order) {
    result[panelType] = t(PANEL_LABEL_KEYS[panelType])
  }
  // Ensure any missing panels still have labels
  for (const key of Object.keys(PANEL_LABEL_KEYS) as PanelType[]) {
    if (!result[key]) {
      result[key] = t(PANEL_LABEL_KEYS[key])
    }
  }
  return result
}

export default function Home() {
  const { activePanel, setMobileSidebarOpen, showPreviewRail, sidebarOrder } = useAppStore()
  const { t } = useI18n()
  const ActivePanel = PANEL_COMPONENTS[activePanel] || ChatPanel
  const orderedLabels = getOrderedPanelLabels(sidebarOrder, t)
  const panelLabel = orderedLabels[activePanel] || t('panel.chat')

  // File preview state
  const [previewFile, setPreviewFile] = useState<{ name: string; path: string; content: string; language: string } | null>(null)

  // Initialize keyboard shortcuts
  useKeyboardShortcuts()

  // Handle export chat event from command palette
  useEffect(() => {
    const handleExport = () => {
      // Dispatch to chat panel
      const event = new CustomEvent('hermes:trigger-export')
      document.dispatchEvent(event)
    }
    document.addEventListener('hermes:export-chat', handleExport)
    return () => document.removeEventListener('hermes:export-chat', handleExport)
  }, [])

  // Handle file preview events from files panel
  useEffect(() => {
    const handleFileSelect = (e: CustomEvent) => {
      const { path } = e.detail
      const demoFile = getDemoFileContent(path)
      if (demoFile) {
        setPreviewFile({
          name: path.split('/').pop() || 'file',
          path,
          content: demoFile.content,
          language: demoFile.language,
        })
      }
    }
    document.addEventListener('hermes:file-select' as string, handleFileSelect as EventListener)
    return () => document.removeEventListener('hermes:file-select' as string, handleFileSelect as EventListener)
  }, [])

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-hermes-bg">
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile header - only visible on small screens */}
          <div className="md:hidden flex items-center gap-3 h-12 px-3 border-b border-hermes-border bg-hermes-sidebar/50 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileSidebarOpen(true)}
              className="text-muted-foreground hover:text-hermes-gold h-8 w-8 p-0"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <span className="text-sm font-medium text-hermes-gold">{panelLabel}</span>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
              <NotificationCenter />
            </div>
          </div>

          {/* Desktop top bar with search, theme, notifications */}
          <div className="hidden md:flex items-center justify-between h-10 px-4 border-b border-hermes-border bg-hermes-sidebar/30 flex-shrink-0">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-hermes-cornsilk/70">{panelLabel}</span>
            </div>
            <div className="flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-hermes-gold h-7 gap-1.5 text-xs px-2"
                      onClick={() => {
                        // Trigger command palette via keyboard shortcut simulation
                        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))
                      }}
                    >
                      <Search className="w-3 h-3" />
                      <span className="hidden lg:inline">{t('btn.search')}</span>
                      <kbd className="hidden lg:inline ml-1 text-[9px] text-muted-foreground/60 bg-hermes-surface px-1.5 py-0.5 rounded border border-hermes-border">⌘K</kbd>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">{t('sidebar.commandPalette')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <ThemeToggle showLabel />
              <NotificationCenter />
            </div>
          </div>

          {/* Main content area with optional preview rail */}
          <div className="flex-1 min-h-0 overflow-hidden flex">
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePanel}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15, ease: 'easeInOut' }}
                  className="h-full"
                >
                  <ActivePanel />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* File Preview Rail */}
            <AnimatePresence>
              {previewFile && (
                <FilePreviewPanel
                  fileName={previewFile.name}
                  filePath={previewFile.path}
                  content={previewFile.content}
                  language={previewFile.language}
                  onClose={() => setPreviewFile(null)}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Status bar at the bottom */}
      <StatusBar />

      {/* Command Palette overlay */}
      <CommandPalette />

      {/* Welcome / Onboarding overlay */}
      <WelcomeScreen />
    </div>
  )
}

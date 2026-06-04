'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAppStore, type PanelType } from '@/lib/store'
import { usePWA } from '@/components/hermes/pwa-register'
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from '@/components/ui/command'
import {
  MessageSquare,
  History,
  FolderOpen,
  Sparkles,
  Clock,
  Brain,
  Users,
  Send,
  UserCog,
  Settings,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Download,
  Moon,
  Sun,
  Search,
  Terminal,
  Code,
  Zap,
  Trash2,
  Mic,
  MicOff,
  PanelRightOpen,
  Keyboard,
  FileText,
  Globe,
  Wrench,
} from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'

interface CommandAction {
  id: string
  label: string
  description?: string
  icon: React.ElementType
  shortcut?: string
  action: () => void
  category: string
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const {
    setActivePanel,
    toggleSidebar,
    addSession,
    selectedModel,
    toggleVoice,
    voiceEnabled,
    showPreviewRail,
    togglePreviewRail,
    activeSessionId,
    messages,
    sessions,
  } = useAppStore()
  const { isInstallable, isInstalled, installApp } = usePWA()
  const { t } = useI18n()

  // Register Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const currentMessages = activeSessionId ? (messages[activeSessionId] || []) : []

  const handleNewSession = useCallback(() => {
    const newSession = {
      id: `session-${Date.now()}`,
      name: t('chat.newChat'),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
      model: selectedModel,
    }
    addSession(newSession)
    toast.success(t('command.newSessionCreated'))
    setOpen(false)
  }, [addSession, selectedModel, t])

  const handleExportChat = useCallback(() => {
    if (!activeSessionId || currentMessages.length === 0) {
      toast.error(t('command.noMessagesExport'))
      setOpen(false)
      return
    }

    const session = sessions.find(s => s.id === activeSessionId)
    const markdown = `# ${session?.name || t('chat.chatExport')}\n\nExported: ${new Date().toLocaleString()}\nModel: ${selectedModel}\n\n---\n\n${currentMessages
      .map((m) => {
        const role = m.role === 'user' ? 'User' : m.role === 'assistant' ? 'Assistant' : 'System'
        const time = new Date(m.timestamp).toLocaleTimeString()
        return `### ${role} (${time})\n\n${m.content}\n`
      })
      .join('\n---\n\n')}`

    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hermes-chat-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(t('command.chatExportedMd'))
    setOpen(false)
  }, [activeSessionId, currentMessages, selectedModel, sessions, t])

  const handleExportJSON = useCallback(() => {
    if (!activeSessionId || currentMessages.length === 0) {
      toast.error(t('command.noMessagesExport'))
      setOpen(false)
      return
    }

    const data = {
      sessionId: activeSessionId,
      sessionName: sessions.find(s => s.id === activeSessionId)?.name,
      model: selectedModel,
      exportedAt: new Date().toISOString(),
      messages: currentMessages.map(m => ({
        role: m.role,
        content: m.content,
        timestamp: new Date(m.timestamp).toISOString(),
        toolActivities: m.toolActivities || [],
      })),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hermes-chat-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(t('command.chatExportedJson'))
    setOpen(false)
  }, [activeSessionId, currentMessages, selectedModel, sessions, t])

  const navigateTo = useCallback((panel: PanelType) => {
    setActivePanel(panel)
    setOpen(false)
  }, [setActivePanel])

  const actions: CommandAction[] = [
    // Navigation
    { id: 'nav-chat', label: t('command.goToChat'), icon: MessageSquare, shortcut: '⌘1', action: () => navigateTo('chat'), category: t('command.navigation') },
    { id: 'nav-sessions', label: t('command.goToSessions'), icon: History, shortcut: '⌘2', action: () => navigateTo('sessions'), category: t('command.navigation') },
    { id: 'nav-files', label: t('command.goToFiles'), icon: FolderOpen, shortcut: '⌘3', action: () => navigateTo('files'), category: t('command.navigation') },
    { id: 'nav-skills', label: t('command.goToSkills'), icon: Sparkles, shortcut: '⌘4', action: () => navigateTo('skills'), category: t('command.navigation') },
    { id: 'nav-cron', label: t('command.goToCron'), icon: Clock, shortcut: '⌘5', action: () => navigateTo('cron'), category: t('command.navigation') },
    { id: 'nav-memory', label: t('command.goToMemory'), icon: Brain, shortcut: '⌘6', action: () => navigateTo('memory'), category: t('command.navigation') },
    { id: 'nav-agents', label: t('command.goToAgents'), icon: Users, shortcut: '⌘7', action: () => navigateTo('agents'), category: t('command.navigation') },
    { id: 'nav-messaging', label: t('command.goToMessaging'), icon: Send, shortcut: '⌘8', action: () => navigateTo('messaging'), category: t('command.navigation') },
    { id: 'nav-profiles', label: t('command.goToProfiles'), icon: UserCog, shortcut: '⌘9', action: () => navigateTo('profiles'), category: t('command.navigation') },
    { id: 'nav-settings', label: t('command.goToSettings'), icon: Settings, shortcut: '⌘0', action: () => navigateTo('settings'), category: t('command.navigation') },
    // Actions
    { id: 'new-session', label: t('command.newChatSession'), icon: Plus, shortcut: '⌘N', action: handleNewSession, category: t('command.actions') },
    { id: 'toggle-sidebar', label: t('command.toggleSidebar'), icon: PanelLeftOpen, shortcut: '⌘B', action: () => { toggleSidebar(); setOpen(false) }, category: t('command.actions') },
    { id: 'toggle-voice', label: t('command.toggleVoice', { action: voiceEnabled ? t('command.disable') : t('command.enable') }), icon: voiceEnabled ? MicOff : Mic, action: () => { toggleVoice(); toast.success(voiceEnabled ? t('sidebar.voiceOff') : t('sidebar.voiceOn')); setOpen(false) }, category: t('command.actions') },
    { id: 'toggle-preview', label: t('command.togglePreview'), icon: PanelRightOpen, action: () => { togglePreviewRail(); setOpen(false) }, category: t('command.actions') },
    // PWA Install (conditional)
    ...(!isInstalled && isInstallable ? [
      { id: 'install-app', label: t('command.installApp'), description: t('command.installAppDesc'), icon: Download, action: () => { installApp(); setOpen(false) }, category: t('command.actions') },
    ] : []),
    // Export
    { id: 'export-md', label: t('command.exportMd'), description: t('command.exportMdDesc'), icon: FileText, shortcut: '⌘⇧E', action: handleExportChat, category: t('command.export') },
    { id: 'export-json', label: t('command.exportJson'), description: t('command.exportJsonDesc'), icon: Download, action: handleExportJSON, category: t('command.export') },
    // Tools
    { id: 'web-search', label: t('command.webSearch'), description: t('command.webSearchDesc'), icon: Search, action: () => { navigateTo('chat'); toast.info(t('chat.searchPlaceholder')); setOpen(false) }, category: t('command.tools') },
    { id: 'terminal', label: t('command.openTerminal'), description: t('command.openTerminalDesc'), icon: Terminal, action: () => { navigateTo('chat'); setOpen(false) }, category: t('command.tools') },
    { id: 'code-gen', label: t('command.codeGen'), description: t('command.codeGenDesc'), icon: Code, action: () => { navigateTo('chat'); toast.info(t('command.codeGenDesc')); setOpen(false) }, category: t('command.tools') },
    { id: 'file-edit', label: t('command.fileEditor'), description: t('command.fileEditorDesc'), icon: Wrench, action: () => { navigateTo('files'); setOpen(false) }, category: t('command.tools') },
    { id: 'browse-web', label: t('command.browseWeb'), description: t('command.browseWebDesc'), icon: Globe, action: () => { navigateTo('chat'); setOpen(false) }, category: t('command.tools') },
  ]

  const categories = [t('command.navigation'), t('command.actions'), t('command.export'), t('command.tools')]

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title={t('command.title')}
      description={t('command.placeholder')}
      className="bg-hermes-surface border-hermes-border [&_[data-slot=dialog-content]]:bg-hermes-surface"
    >
      <CommandInput placeholder={t('command.placeholder')} className="text-hermes-cornsilk" />
      <CommandList className="max-h-[400px]">
        <CommandEmpty className="text-muted-foreground">{t('command.noResults')}</CommandEmpty>
        {categories.map((category) => {
          const categoryActions = actions.filter((a) => a.category === category)
          if (categoryActions.length === 0) return null
          return (
            <CommandGroup key={category} heading={category} className="[&_[cmdk-group-heading]]:text-hermes-gold/70 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider">
              {categoryActions.map((action) => {
                const Icon = action.icon
                return (
                  <CommandItem
                    key={action.id}
                    onSelect={action.action}
                    className="text-hermes-cornsilk data-[selected=true]:bg-hermes-gold/10 data-[selected=true]:text-hermes-gold cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-hermes-teal" />
                    <div className="flex-1">
                      <span className="text-sm">{action.label}</span>
                      {action.description && (
                        <span className="text-[10px] text-muted-foreground ml-2">{action.description}</span>
                      )}
                    </div>
                    {action.shortcut && <CommandShortcut className="text-hermes-bronze/60">{action.shortcut}</CommandShortcut>}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          )
        })}
        <CommandSeparator className="bg-hermes-border" />
        <CommandGroup heading={t('command.keyboardShortcuts')} className="[&_[cmdk-group-heading]]:text-hermes-gold/70 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider">
          <CommandItem className="text-muted-foreground cursor-default" disabled>
            <Keyboard className="w-4 h-4 text-hermes-bronze/50" />
            <span className="text-xs">⌘K Open Command Palette</span>
          </CommandItem>
          <CommandItem className="text-muted-foreground cursor-default" disabled>
            <Keyboard className="w-4 h-4 text-hermes-bronze/50" />
            <span className="text-xs">⌘N New Session</span>
          </CommandItem>
          <CommandItem className="text-muted-foreground cursor-default" disabled>
            <Keyboard className="w-4 h-4 text-hermes-bronze/50" />
            <span className="text-xs">⌘B Toggle Sidebar</span>
          </CommandItem>
          <CommandItem className="text-muted-foreground cursor-default" disabled>
            <Keyboard className="w-4 h-4 text-hermes-bronze/50" />
            <span className="text-xs">⌘⇧E Export Chat</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}

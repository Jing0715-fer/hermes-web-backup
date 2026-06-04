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
      name: 'New Chat',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
      model: selectedModel,
    }
    addSession(newSession)
    toast.success('New session created')
    setOpen(false)
  }, [addSession, selectedModel])

  const handleExportChat = useCallback(() => {
    if (!activeSessionId || currentMessages.length === 0) {
      toast.error('No messages to export')
      setOpen(false)
      return
    }

    const session = sessions.find(s => s.id === activeSessionId)
    const markdown = `# ${session?.name || 'Chat Export'}\n\nExported: ${new Date().toLocaleString()}\nModel: ${selectedModel}\n\n---\n\n${currentMessages
      .map((m) => {
        const role = m.role === 'user' ? '👤 User' : m.role === 'assistant' ? '🤖 Assistant' : '🔧 System'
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
    toast.success('Chat exported as Markdown')
    setOpen(false)
  }, [activeSessionId, currentMessages, selectedModel, sessions])

  const handleExportJSON = useCallback(() => {
    if (!activeSessionId || currentMessages.length === 0) {
      toast.error('No messages to export')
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
    toast.success('Chat exported as JSON')
    setOpen(false)
  }, [activeSessionId, currentMessages, selectedModel, sessions])

  const navigateTo = useCallback((panel: PanelType) => {
    setActivePanel(panel)
    setOpen(false)
  }, [setActivePanel])

  const actions: CommandAction[] = [
    // Navigation
    { id: 'nav-chat', label: 'Go to Chat', icon: MessageSquare, shortcut: '⌘1', action: () => navigateTo('chat'), category: 'Navigation' },
    { id: 'nav-sessions', label: 'Go to Sessions', icon: History, shortcut: '⌘2', action: () => navigateTo('sessions'), category: 'Navigation' },
    { id: 'nav-files', label: 'Go to File Browser', icon: FolderOpen, shortcut: '⌘3', action: () => navigateTo('files'), category: 'Navigation' },
    { id: 'nav-skills', label: 'Go to Skills', icon: Sparkles, shortcut: '⌘4', action: () => navigateTo('skills'), category: 'Navigation' },
    { id: 'nav-cron', label: 'Go to Cron', icon: Clock, shortcut: '⌘5', action: () => navigateTo('cron'), category: 'Navigation' },
    { id: 'nav-memory', label: 'Go to Memory', icon: Brain, shortcut: '⌘6', action: () => navigateTo('memory'), category: 'Navigation' },
    { id: 'nav-agents', label: 'Go to Agents', icon: Users, shortcut: '⌘7', action: () => navigateTo('agents'), category: 'Navigation' },
    { id: 'nav-messaging', label: 'Go to Messaging', icon: Send, shortcut: '⌘8', action: () => navigateTo('messaging'), category: 'Navigation' },
    { id: 'nav-profiles', label: 'Go to Profiles', icon: UserCog, shortcut: '⌘9', action: () => navigateTo('profiles'), category: 'Navigation' },
    { id: 'nav-settings', label: 'Go to Settings', icon: Settings, shortcut: '⌘0', action: () => navigateTo('settings'), category: 'Navigation' },
    // Actions
    { id: 'new-session', label: 'New Chat Session', icon: Plus, shortcut: '⌘N', action: handleNewSession, category: 'Actions' },
    { id: 'toggle-sidebar', label: 'Toggle Sidebar', icon: PanelLeftOpen, shortcut: '⌘B', action: () => { toggleSidebar(); setOpen(false) }, category: 'Actions' },
    { id: 'toggle-voice', label: `${voiceEnabled ? 'Disable' : 'Enable'} Voice`, icon: voiceEnabled ? MicOff : Mic, action: () => { toggleVoice(); toast.success(voiceEnabled ? 'Voice disabled' : 'Voice enabled'); setOpen(false) }, category: 'Actions' },
    { id: 'toggle-preview', label: 'Toggle Preview Rail', icon: PanelRightOpen, action: () => { togglePreviewRail(); setOpen(false) }, category: 'Actions' },
    // PWA Install (conditional)
    ...(!isInstalled && isInstallable ? [
      { id: 'install-app', label: 'Install App', description: 'Install Hermes as a desktop app', icon: Download, action: () => { installApp(); setOpen(false) }, category: 'Actions' },
    ] : []),
    // Export
    { id: 'export-md', label: 'Export Chat as Markdown', description: 'Download current conversation as .md file', icon: FileText, shortcut: '⌘⇧E', action: handleExportChat, category: 'Export' },
    { id: 'export-json', label: 'Export Chat as JSON', description: 'Download current conversation as .json file', icon: Download, action: handleExportJSON, category: 'Export' },
    // Tools
    { id: 'web-search', label: 'Web Search', description: 'Search the web for information', icon: Search, action: () => { navigateTo('chat'); toast.info('Type your search query in the chat'); setOpen(false) }, category: 'Tools' },
    { id: 'terminal', label: 'Open Terminal', description: 'Execute terminal commands', icon: Terminal, action: () => { navigateTo('chat'); setOpen(false) }, category: 'Tools' },
    { id: 'code-gen', label: 'Code Generation', description: 'Generate code from description', icon: Code, action: () => { navigateTo('chat'); toast.info('Describe the code you want to generate'); setOpen(false) }, category: 'Tools' },
    { id: 'file-edit', label: 'File Editor', description: 'Read and write files', icon: Wrench, action: () => { navigateTo('files'); setOpen(false) }, category: 'Tools' },
    { id: 'browse-web', label: 'Browse Web', description: 'Navigate and interact with web pages', icon: Globe, action: () => { navigateTo('chat'); setOpen(false) }, category: 'Tools' },
  ]

  const categories = ['Navigation', 'Actions', 'Export', 'Tools']

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Hermes Command Palette"
      description="Search for commands, navigate panels, and perform actions..."
      className="bg-hermes-surface border-hermes-border [&_[data-slot=dialog-content]]:bg-hermes-surface"
    >
      <CommandInput placeholder="Type a command or search..." className="text-hermes-cornsilk" />
      <CommandList className="max-h-[400px]">
        <CommandEmpty className="text-muted-foreground">No results found.</CommandEmpty>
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
        <CommandGroup heading="Keyboard Shortcuts" className="[&_[cmdk-group-heading]]:text-hermes-gold/70 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider">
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

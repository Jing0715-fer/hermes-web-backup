'use client'

import { useEffect } from 'react'
import { useAppStore, type PanelType } from '@/lib/store'
import { toast } from 'sonner'

export function useKeyboardShortcuts() {
  const {
    setActivePanel,
    toggleSidebar,
    addSession,
    selectedModel,
    toggleVoice,
    voiceEnabled,
    setMobileSidebarOpen,
  } = useAppStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey

      // Cmd+N: New Session
      if (isMeta && e.key === 'n') {
        e.preventDefault()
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
        return
      }

      // Cmd+B: Toggle Sidebar
      if (isMeta && e.key === 'b') {
        e.preventDefault()
        toggleSidebar()
        return
      }

      // Cmd+Shift+E: Export Chat
      if (isMeta && e.shiftKey && e.key === 'E') {
        e.preventDefault()
        // Trigger export by dispatching a custom event
        document.dispatchEvent(new CustomEvent('hermes:export-chat'))
        return
      }

      // Cmd+1-0: Navigate panels
      if (isMeta && e.key >= '1' && e.key <= '9') {
        e.preventDefault()
        const panels: PanelType[] = ['chat', 'sessions', 'files', 'skills', 'cron', 'memory', 'agents', 'messaging', 'profiles']
        const index = parseInt(e.key) - 1
        if (index < panels.length) {
          setActivePanel(panels[index])
        }
        return
      }

      // Cmd+0: Settings
      if (isMeta && e.key === '0') {
        e.preventDefault()
        setActivePanel('settings')
        return
      }

      // Cmd+/: Toggle voice
      if (isMeta && e.key === '/') {
        e.preventDefault()
        toggleVoice()
        toast.success(voiceEnabled ? 'Voice disabled' : 'Voice enabled')
        return
      }

      // Escape on mobile: close sidebar
      if (e.key === 'Escape') {
        setMobileSidebarOpen(false)
        return
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [addSession, selectedModel, toggleSidebar, setActivePanel, toggleVoice, voiceEnabled, setMobileSidebarOpen])
}

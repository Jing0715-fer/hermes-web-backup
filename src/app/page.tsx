'use client'

import { useAppStore, type PanelType } from '@/lib/store'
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
import { SettingsPanel } from '@/components/hermes/settings-panel'
import { StatusBar } from '@/components/hermes/status-bar'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, MessageSquare, History, FolderOpen, Sparkles, Clock, Brain, Users, Send, UserCog, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'

const PANEL_COMPONENTS: Record<string, React.ComponentType> = {
  chat: ChatPanel,
  sessions: SessionsPanel,
  files: FilesPanel,
  skills: SkillsPanel,
  cron: CronPanel,
  memory: MemoryPanel,
  agents: AgentsPanel,
  messaging: MessagingPanel,
  profiles: ProfilesPanel,
  settings: SettingsPanel,
}

const PANEL_LABELS: Record<PanelType, string> = {
  chat: 'Chat',
  sessions: 'Sessions',
  files: 'File Browser',
  skills: 'Skills',
  cron: 'Cron',
  memory: 'Memory',
  agents: 'Agents',
  messaging: 'Messaging',
  profiles: 'Profiles',
  settings: 'Settings',
}

export default function Home() {
  const { activePanel, setMobileSidebarOpen } = useAppStore()
  const ActivePanel = PANEL_COMPONENTS[activePanel] || ChatPanel
  const panelLabel = PANEL_LABELS[activePanel] || 'Chat'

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
          </div>

          {/* Main panel content */}
          <div className="flex-1 min-h-0 overflow-hidden">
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
        </div>
      </div>

      {/* Status bar at the bottom */}
      <StatusBar />
    </div>
  )
}

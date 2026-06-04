'use client'

import { useAppStore } from '@/lib/store'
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
import { motion, AnimatePresence } from 'framer-motion'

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

export default function Home() {
  const { activePanel } = useAppStore()
  const ActivePanel = PANEL_COMPONENTS[activePanel] || ChatPanel

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-hermes-bg">
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-hidden">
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
      </main>
    </div>
  )
}

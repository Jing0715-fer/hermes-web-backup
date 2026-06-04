'use client'

import { motion, AnimatePresence } from 'framer-motion'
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
  Mic,
  MicOff,
  ChevronLeft,
  ChevronRight,
  Zap,
  X,
  Search,
} from 'lucide-react'
import { useAppStore, type PanelType } from '@/lib/store'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ThemeToggle } from '@/components/hermes/theme-toggle'
import { NotificationCenter } from '@/components/hermes/notification-center'

interface NavItem {
  id: PanelType
  icon: React.ElementType
  label: string
}

const navItems: NavItem[] = [
  { id: 'chat', icon: MessageSquare, label: 'Chat' },
  { id: 'sessions', icon: History, label: 'Sessions' },
  { id: 'files', icon: FolderOpen, label: 'File Browser' },
  { id: 'skills', icon: Sparkles, label: 'Skills' },
  { id: 'cron', icon: Clock, label: 'Cron' },
  { id: 'memory', icon: Brain, label: 'Memory' },
  { id: 'agents', icon: Users, label: 'Agents' },
  { id: 'messaging', icon: Send, label: 'Messaging' },
  { id: 'voice', icon: Mic, label: 'Voice' },
  { id: 'profiles', icon: UserCog, label: 'Profiles' },
  { id: 'settings', icon: Settings, label: 'Settings' },
]

// Mobile sidebar using Sheet component
function MobileSidebar() {
  const { activePanel, setActivePanel, mobileSidebarOpen, setMobileSidebarOpen, voiceEnabled, toggleVoice } = useAppStore()

  return (
    <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
      <SheetContent side="left" className="w-64 bg-hermes-sidebar border-hermes-border p-0">
        <SheetHeader className="px-4 pt-4 pb-2 border-b border-hermes-border">
          <SheetTitle className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-hermes-gold to-hermes-bronze flex items-center justify-center">
              <Zap className="w-4 h-4 text-hermes-bg" />
            </div>
            <span className="text-hermes-gold font-bold text-lg">Hermes</span>
          </SheetTitle>
        </SheetHeader>

        {/* Navigation - always showing labels */}
        <nav className="flex-1 py-2 px-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activePanel === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActivePanel(item.id)}
                className={`
                  w-full flex items-center gap-3 rounded-lg px-3 py-2.5 mb-0.5 transition-all duration-150
                  ${isActive
                    ? 'bg-hermes-surface text-hermes-gold shadow-sm border border-hermes-bronze/30'
                    : 'text-muted-foreground hover:bg-hermes-surface/50 hover:text-hermes-cornsilk'
                  }
                `}
              >
                <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-hermes-gold' : ''}`} />
                <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Quick actions */}
        <div className="px-3 py-2 border-t border-hermes-border flex items-center gap-1">
          <ThemeToggle showLabel />
          <NotificationCenter />
        </div>

        {/* Bottom section */}
        <div className="border-t border-hermes-border p-3 space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleVoice}
              className={`p-1.5 rounded-lg transition-colors ${
                voiceEnabled
                  ? 'text-hermes-gold bg-hermes-gold/10'
                  : 'text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-surface/50'
              }`}
            >
              {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>
            <span className="text-xs text-muted-foreground">Voice</span>
            <Switch
              checked={voiceEnabled}
              onCheckedChange={toggleVoice}
              className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border ml-auto"
            />
          </div>
          <div className="flex items-center gap-3">
            <Avatar className="w-7 h-7 border border-hermes-bronze/50">
              <AvatarFallback className="bg-hermes-surface text-hermes-gold text-[10px] font-bold">
                H
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-hermes-cornsilk truncate">Hermes User</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// Desktop sidebar (original)
function DesktopSidebar() {
  const { activePanel, setActivePanel, sidebarExpanded, toggleSidebar, voiceEnabled, toggleVoice } = useAppStore()

  return (
    <TooltipProvider delayDuration={200}>
      <motion.aside
        className="h-full flex flex-col border-r border-hermes-border bg-hermes-sidebar relative z-10"
        animate={{ width: sidebarExpanded ? 200 : 56 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-3 h-12 border-b border-hermes-border flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-hermes-gold to-hermes-bronze flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-hermes-bg" />
          </div>
          <AnimatePresence>
            {sidebarExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="text-hermes-gold font-bold text-lg whitespace-nowrap"
              >
                Hermes
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-1.5 px-1.5 overflow-y-auto custom-scrollbar min-h-0">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activePanel === item.id

            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setActivePanel(item.id)}
                    className={`
                      w-full flex items-center gap-2.5 rounded-lg transition-all duration-150
                      ${sidebarExpanded ? 'px-2.5' : 'px-0 justify-center'}
                      ${isActive
                        ? 'bg-hermes-surface text-hermes-gold shadow-sm border border-hermes-bronze/30'
                        : 'text-muted-foreground hover:bg-hermes-surface/50 hover:text-hermes-cornsilk'
                      }
                      py-2
                    `}
                  >
                    <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-hermes-gold' : ''}`} />
                    <AnimatePresence>
                      {sidebarExpanded && (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          className="text-xs font-medium whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </TooltipTrigger>
                {!sidebarExpanded && (
                  <TooltipContent side="right" className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
                    {item.label}
                  </TooltipContent>
                )}
              </Tooltip>
            )
          })}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-hermes-border p-2 space-y-1.5 flex-shrink-0">
          {/* Theme + Notifications row */}
          <div className={`flex items-center gap-1 ${sidebarExpanded ? '' : 'justify-center'}`}>
            <ThemeToggle showLabel={sidebarExpanded} />
            <NotificationCenter />
            {sidebarExpanded && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-surface/50 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">Command Palette (⌘K)</TooltipContent>
              </Tooltip>
            )}
          </div>

          {/* Voice toggle */}
          <div className={`flex items-center gap-2 ${sidebarExpanded ? '' : 'justify-center'}`}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={toggleVoice}
                  className={`p-1.5 rounded-lg transition-colors ${
                    voiceEnabled
                      ? 'text-hermes-gold bg-hermes-gold/10'
                      : 'text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-surface/50'
                  }`}
                >
                  {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
                {voiceEnabled ? 'Voice On' : 'Voice Off'}
              </TooltipContent>
            </Tooltip>
            {sidebarExpanded && (
              <div className="flex items-center gap-2 flex-1">
                <span className="text-[10px] text-muted-foreground">Voice</span>
                <Switch
                  checked={voiceEnabled}
                  onCheckedChange={toggleVoice}
                  className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                />
              </div>
            )}
          </div>

          {/* Profile avatar */}
          <div className={`flex items-center gap-2 ${sidebarExpanded ? '' : 'justify-center'}`}>
            <Avatar className="w-7 h-7 border border-hermes-bronze/50">
              <AvatarFallback className="bg-hermes-surface text-hermes-gold text-[10px] font-bold">
                H
              </AvatarFallback>
            </Avatar>
            {sidebarExpanded && (
              <span className="text-xs text-hermes-cornsilk truncate">Hermes User</span>
            )}
          </div>
        </div>

        {/* Expand/Collapse toggle */}
        <button
          onClick={toggleSidebar}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-hermes-surface border border-hermes-border flex items-center justify-center hover:bg-hermes-gold/10 hover:border-hermes-bronze transition-colors z-20"
        >
          {sidebarExpanded ? (
            <ChevronLeft className="w-3 h-3 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-3 h-3 text-muted-foreground" />
          )}
        </button>
      </motion.aside>
    </TooltipProvider>
  )
}

export function Sidebar() {
  return (
    <>
      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden md:block h-full">
        <DesktopSidebar />
      </div>
      {/* Mobile sidebar - shown on mobile */}
      <div className="md:hidden">
        <MobileSidebar />
      </div>
    </>
  )
}

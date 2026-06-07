'use client'

import { motion, AnimatePresence } from 'framer-motion'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverlay,
  UniqueIdentifier,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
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
  Search,
  GripVertical,
  RotateCcw,
  Lock,
  Unlock,
} from 'lucide-react'
import { useAppStore, type PanelType, DEFAULT_SIDEBAR_ORDER } from '@/lib/store'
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
import { useI18n } from '@/lib/i18n'
import { useState, useCallback, useEffect } from 'react'

interface NavItem {
  id: PanelType
  icon: React.ElementType
  label: string
}

const NAV_ITEM_KEYS: Record<PanelType, string> = {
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

function useNavItems(): Record<PanelType, NavItem> {
  const { t } = useI18n()
  return {
    chat: { id: 'chat', icon: MessageSquare, label: t('panel.chat') },
    sessions: { id: 'sessions', icon: History, label: t('panel.sessions') },
    files: { id: 'files', icon: FolderOpen, label: t('panel.files') },
    skills: { id: 'skills', icon: Sparkles, label: t('panel.skills') },
    cron: { id: 'cron', icon: Clock, label: t('panel.cron') },
    memory: { id: 'memory', icon: Brain, label: t('panel.memory') },
    agents: { id: 'agents', icon: Users, label: t('panel.agents') },
    messaging: { id: 'messaging', icon: Send, label: t('panel.messaging') },
    voice: { id: 'voice', icon: Mic, label: t('panel.voice') },
    profiles: { id: 'profiles', icon: UserCog, label: t('panel.profiles') },
    settings: { id: 'settings', icon: Settings, label: t('panel.settings') },
  }
}

// ─── Desktop: Sortable nav item ────────────────────────────────────────────────
function SortableNavItem({
  item,
  isActive,
  sidebarExpanded,
  onNavigate,
  isLocked,
}: {
  item: NavItem
  isActive: boolean
  sidebarExpanded: boolean
  onNavigate: () => void
  isLocked: boolean
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: isLocked })

  const Icon = item.icon

  // Track whether a drag just ended to suppress the click that follows
  const [dragEnded, setDragEnded] = useState(false)
  useEffect(() => {
    if (isDragging) {
      setDragEnded(true)
    }
  }, [isDragging])

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          ref={setNodeRef}
          style={style}
          className={`
            group relative w-full flex items-center gap-2.5 rounded-lg transition-all duration-200
            ${sidebarExpanded ? 'px-2.5' : 'px-0 justify-center'}
            ${isActive
              ? 'bg-hermes-surface text-hermes-gold shadow-sm border border-hermes-bronze/30'
              : 'text-muted-foreground hover:bg-hermes-surface/50 hover:text-hermes-cornsilk border border-transparent'
            }
            ${isDragging
              ? 'opacity-80 scale-105 shadow-lg shadow-hermes-gold/20 ring-2 ring-hermes-gold/50 bg-hermes-surface'
              : ''
            }
            py-2
          `}
          data-panel={item.id}
          onClickCapture={(e) => {
            onNavigate();
          }}
        >
          {/* Drag handle - only visible when unlocked */}
          {!isLocked && sidebarExpanded && (
            <div
              className={`
                flex items-center justify-center w-4 h-4 rounded
                opacity-0 group-hover:opacity-80
                transition-opacity duration-150 flex-shrink-0 cursor-grab active:cursor-grabbing
                ${isDragging ? 'opacity-80' : ''}
                text-muted-foreground hover:text-hermes-gold
              `}
              {...attributes}
              {...listeners}
            >
              <GripVertical className="w-3 h-3" />
            </div>
          )}

          <Icon
            className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-hermes-gold' : ''}`}
          />

          <AnimatePresence>
            {sidebarExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="text-xs font-medium whitespace-nowrap flex-1"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </TooltipTrigger>
      {!sidebarExpanded && (
        <TooltipContent side="right" className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
          {item.label}
        </TooltipContent>
      )}
    </Tooltip>
  )
}

// ─── Mobile: Sortable nav item ────────────────────────────────────────────────
function MobileSortableNavItem({
  item,
  isActive,
  isLocked,
  onNavigate,
}: {
  item: NavItem
  isActive: boolean
  isLocked: boolean
  onNavigate: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: isLocked })

  const Icon = item.icon

  // Track whether a drag just ended to suppress the click that follows
  const [dragEnded, setDragEnded] = useState(false)
  useEffect(() => {
    if (isDragging) {
      setDragEnded(true)
    }
  }, [isDragging])

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group relative w-full flex items-center gap-3 rounded-lg px-3 py-2.5 mb-0.5 transition-all duration-200
        ${isActive
          ? 'bg-hermes-surface text-hermes-gold shadow-sm border border-hermes-bronze/30'
          : 'text-muted-foreground hover:bg-hermes-surface/50 hover:text-hermes-cornsilk border border-transparent'
        }
        ${isDragging
          ? 'opacity-80 scale-105 shadow-lg shadow-hermes-gold/20 ring-2 ring-hermes-gold/50 bg-hermes-surface'
          : ''
        }
      `}
      onClick={(e) => {
        if (dragEnded) {
          e.preventDefault()
          e.stopPropagation()
          setDragEnded(false)
          return
        }
        onNavigate()
      }}
    >
      {/* Drag handle */}
      {!isLocked && (
        <div
          className="flex items-center justify-center w-4 h-4 opacity-0 group-hover:opacity-80 transition-opacity cursor-grab active:cursor-grabbing text-muted-foreground hover:text-hermes-gold flex-shrink-0"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="w-3 h-3" />
        </div>
      )}
      <Icon
        className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-hermes-gold' : ''}`}
      />
      <span
        className="text-sm font-medium whitespace-nowrap flex-1"
      >
        {item.label}
      </span>
    </div>
  )
}

// ─── Drag overlay item ──────────────────────────────────────────────────────────
function DragOverlayItem({
  item,
  sidebarExpanded,
}: {
  item: NavItem
  sidebarExpanded: boolean
}) {
  const Icon = item.icon
  return (
    <div
      className={`
        flex items-center gap-2.5 rounded-lg py-2 px-2.5
        bg-hermes-surface border-2 border-hermes-gold/60
        shadow-xl shadow-hermes-gold/30
        ring-2 ring-hermes-gold/40
        scale-105
        transition-all duration-100
        ${sidebarExpanded ? '' : 'justify-center px-0'}
      `}
    >
      <GripVertical className="w-3 h-3 text-hermes-gold flex-shrink-0" />
      <Icon className="w-[18px] h-[18px] flex-shrink-0 text-hermes-gold" />
      {sidebarExpanded && (
        <span className="text-xs font-medium whitespace-nowrap text-hermes-gold">
          {item.label}
        </span>
      )}
    </div>
  )
}

// ─── Mobile Drag overlay item ───────────────────────────────────────────────────
function MobileDragOverlayItem({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 bg-hermes-surface border-2 border-hermes-gold/60 shadow-xl shadow-hermes-gold/30 ring-2 ring-hermes-gold/40 scale-105">
      <GripVertical className="w-3 h-3 text-hermes-gold" />
      <Icon className="w-[18px] h-[18px] text-hermes-gold" />
      <span className="text-sm font-medium text-hermes-gold">{item.label}</span>
    </div>
  )
}

// ─── Lock/Unlock toggle row (shared) ──────────────────────────────────────────
function LockToggle({
  sidebarLocked,
  toggleSidebarLocked,
  sidebarExpanded,
  compact = false,
}: {
  sidebarLocked: boolean
  toggleSidebarLocked: () => void
  sidebarExpanded: boolean
  compact?: boolean
}) {
  const { t } = useI18n()
  if (compact) {
    // Desktop sidebar compact mode
    return (
      <div className={`flex items-center gap-1 ${sidebarExpanded ? '' : 'justify-center'}`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={toggleSidebarLocked}
              className={`p-1.5 rounded-lg transition-colors ${
                sidebarLocked
                  ? 'text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-surface/50'
                  : 'text-hermes-gold bg-hermes-gold/10'
              }`}
            >
              {sidebarLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
            {sidebarLocked ? t('sidebar.unlockToReorder') : t('sidebar.lockSidebarOrder')}
          </TooltipContent>
        </Tooltip>
        {sidebarExpanded && (
          <div className="flex items-center gap-2 flex-1">
            <span className="text-[10px] text-muted-foreground">
              {sidebarLocked ? t('sidebar.locked') : t('sidebar.edit')}
            </span>
            <Switch
              checked={!sidebarLocked}
              onCheckedChange={() => toggleSidebarLocked()}
              className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
            />
          </div>
        )}
      </div>
    )
  }

  // Mobile sidebar full mode
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={toggleSidebarLocked}
        className={`p-1.5 rounded-lg transition-colors ${
          sidebarLocked
            ? 'text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-surface/50'
            : 'text-hermes-gold bg-hermes-gold/10'
        }`}
      >
        {sidebarLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
      </button>
      <span className="text-xs text-muted-foreground">
        {sidebarLocked ? t('sidebar.locked') : t('sidebar.unlocked')}
      </span>
      <Switch
        checked={!sidebarLocked}
        onCheckedChange={() => toggleSidebarLocked()}
        className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border ml-auto"
      />
    </div>
  )
}

// ─── Mobile sidebar ────────────────────────────────────────────────────────────
function MobileSidebar() {
  const {
    activePanel,
    setActivePanel,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    voiceEnabled,
    toggleVoice,
    sidebarOrder,
    setSidebarOrder,
    sidebarLocked,
    toggleSidebarLocked,
  } = useAppStore()
  const { t } = useI18n()
  const NAV_ITEM_MAP = useNavItems()

  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  const orderedNavItems = sidebarOrder.map(id => NAV_ITEM_MAP[id])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 15,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id)
  }, [])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (over && active.id !== over.id) {
      const oldIndex = sidebarOrder.indexOf(active.id as PanelType)
      const newIndex = sidebarOrder.indexOf(over.id as PanelType)
      const newOrder = arrayMove(sidebarOrder, oldIndex, newIndex)
      setSidebarOrder(newOrder)
    }
  }, [sidebarOrder, setSidebarOrder])

  const handleDragCancel = useCallback(() => {
    setActiveId(null)
  }, [])

  const isOrderChanged = sidebarOrder.some((id, i) => id !== DEFAULT_SIDEBAR_ORDER[i])
  const handleResetOrder = useCallback(() => {
    setSidebarOrder([...DEFAULT_SIDEBAR_ORDER])
  }, [setSidebarOrder])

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

        {/* Navigation */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext
            items={sidebarOrder}
            strategy={verticalListSortingStrategy}
            disabled={sidebarLocked}
          >
            <nav className="flex-1 py-2 px-2 overflow-y-auto custom-scrollbar">
              {orderedNavItems.map((item) => (
                <MobileSortableNavItem
                  key={item.id}
                  item={item}
                  isActive={activePanel === item.id}
                  isLocked={sidebarLocked}
                  onNavigate={() => setActivePanel(item.id)}
                />
              ))}
            </nav>
          </SortableContext>
          <DragOverlay>
            {activeId ? (
              <MobileDragOverlayItem item={NAV_ITEM_MAP[activeId as PanelType]} />
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Quick actions */}
        <div className="px-3 py-2 border-t border-hermes-border flex items-center gap-1">
        </div>

        {/* Bottom section */}
        <div className="border-t border-hermes-border p-3 space-y-3">
          {/* Lock/Unlock toggle */}
          <LockToggle
            sidebarLocked={sidebarLocked}
            toggleSidebarLocked={toggleSidebarLocked}
            sidebarExpanded={true}
          />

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
            <span className="text-xs text-muted-foreground">{t('sidebar.voice')}</span>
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
          {isOrderChanged && (
            <button
              onClick={handleResetOrder}
              className="flex items-center gap-1.5 text-[10px] text-muted-foreground hover:text-hermes-gold transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              {t('sidebar.resetOrder')}
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ─── Desktop sidebar ──────────────────────────────────────────────────────────
function DesktopSidebar() {
  const {
    activePanel,
    setActivePanel,
    sidebarExpanded,
    toggleSidebar,
    voiceEnabled,
    toggleVoice,
    sidebarOrder,
    setSidebarOrder,
    sidebarLocked,
    toggleSidebarLocked,
  } = useAppStore()
  const { t } = useI18n()
  const NAV_ITEM_MAP = useNavItems()

  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  const orderedNavItems = sidebarOrder.map(id => NAV_ITEM_MAP[id])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 15,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id)
  }, [])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (over && active.id !== over.id) {
      const oldIndex = sidebarOrder.indexOf(active.id as PanelType)
      const newIndex = sidebarOrder.indexOf(over.id as PanelType)
      const newOrder = arrayMove(sidebarOrder, oldIndex, newIndex)
      setSidebarOrder(newOrder)
    }
  }, [sidebarOrder, setSidebarOrder])

  const handleDragCancel = useCallback(() => {
    setActiveId(null)
  }, [])

  const isOrderChanged = sidebarOrder.some((id, i) => id !== DEFAULT_SIDEBAR_ORDER[i])
  const handleResetOrder = useCallback(() => {
    setSidebarOrder([...DEFAULT_SIDEBAR_ORDER])
  }, [setSidebarOrder])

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
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext
            items={sidebarOrder}
            strategy={verticalListSortingStrategy}
            disabled={sidebarLocked}
          >
            <nav
              className="flex-1 py-1.5 px-1.5 overflow-y-auto custom-scrollbar min-h-0"
              onClick={(e) => {
                // Event delegation: find the closest nav item with data-panel
                const target = (e.target as HTMLElement).closest('[data-panel]');
                if (target) {
                  const panel = target.getAttribute('data-panel');
                  if (panel) setActivePanel(panel as PanelType);
                }
              }}
            >
              {orderedNavItems.map((item) => (
                <SortableNavItem
                  key={item.id}
                  item={item}
                  isActive={activePanel === item.id}
                  sidebarExpanded={sidebarExpanded}
                  onNavigate={() => setActivePanel(item.id)}
                  isLocked={sidebarLocked}
                />
              ))}
            </nav>
          </SortableContext>
          <DragOverlay>
            {activeId ? (
              <DragOverlayItem
                item={NAV_ITEM_MAP[activeId as PanelType]}
                sidebarExpanded={sidebarExpanded}
              />
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Bottom section */}
        <div className="border-t border-hermes-border p-2 space-y-1.5 flex-shrink-0">
          {/* Lock/Unlock toggle */}
          <LockToggle
            sidebarLocked={sidebarLocked}
            toggleSidebarLocked={toggleSidebarLocked}
            sidebarExpanded={sidebarExpanded}
            compact
          />

          {/* Theme + Notifications row */}
          <div className={`flex items-center gap-1 ${sidebarExpanded ? '' : 'justify-center'}`}>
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
                <TooltipContent side="right" className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">{t('sidebar.commandPalette')}</TooltipContent>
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
                {voiceEnabled ? t('sidebar.voiceOn') : t('sidebar.voiceOff')}
              </TooltipContent>
            </Tooltip>
            {sidebarExpanded && (
              <div className="flex items-center gap-2 flex-1">
                <span className="text-[10px] text-muted-foreground">{t('sidebar.voice')}</span>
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

          {/* Reset order button */}
          {isOrderChanged && sidebarExpanded && (
            <button
              onClick={handleResetOrder}
              className="flex items-center gap-1.5 text-[10px] text-muted-foreground hover:text-hermes-gold transition-colors px-1 pt-1"
            >
              <RotateCcw className="w-3 h-3" />
              {t('sidebar.resetOrder')}
            </button>
          )}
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

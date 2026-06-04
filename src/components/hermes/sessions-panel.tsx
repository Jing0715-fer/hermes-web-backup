'use client'

import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { useAppStore } from '@/lib/store'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  Trash2,
  MessageSquare,
  Clock,
  MoreHorizontal,
  Pencil,
  Check,
  X,
  Pin,
  PinOff,
  Download,
  ArrowUpDown,
  CheckSquare,
  Square,
  Trash2Icon,
  Inbox,
  Tag,
  Calendar,
  Hash,
  Bot,
  Zap,
  FolderOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatDistanceToNow, format } from 'date-fns'
import { useI18n } from '@/lib/i18n'

// ─── Types ───────────────────────────────────────────────────────────────────

type SortOption = 'updatedAt' | 'createdAt' | 'name' | 'messageCount'

interface SessionTag {
  id: string
  label: string
  color: string
}

interface SessionMeta {
  pinned: boolean
  tags: string[]
}

// ─── Constants ───────────────────────────────────────────────────────────────

const AVAILABLE_TAGS: SessionTag[] = [
  { id: 'work', label: 'Work', color: '#4dd0e1' },
  { id: 'personal', label: 'Personal', color: '#FFD700' },
  { id: 'research', label: 'Research', color: '#ba68c8' },
  { id: 'coding', label: 'Coding', color: '#4caf50' },
  { id: 'writing', label: 'Writing', color: '#ffa726' },
  { id: 'debug', label: 'Debug', color: '#ef5350' },
]

const SORT_LABELS: Record<SortOption, string> = {
  updatedAt: 'sessions.sortUpdatedAt',
  createdAt: 'sessions.sortCreatedAt',
  name: 'sessions.sortName',
  messageCount: 'sessions.sortMessageCount',
}

// ─── Component ───────────────────────────────────────────────────────────────

export function SessionsPanel() {
  const {
    sessions,
    activeSessionId,
    setActiveSession,
    deleteSession,
    addSession,
    selectedModel,
    messages,
  } = useAppStore()

  const { t } = useI18n()

  // ── State ──
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('updatedAt')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [batchMode, setBatchMode] = useState(false)
  const [detailSessionId, setDetailSessionId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [sessionMeta, setSessionMeta] = useState<Record<string, SessionMeta>>(() => {
    const initial: Record<string, SessionMeta> = {}
    // We'll lazily populate as sessions are encountered
    return initial
  })
  const [tagPickerFor, setTagPickerFor] = useState<string | null>(null)

  const renameInputRef = useRef<HTMLInputElement>(null)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Get or create meta for a session ─────────────────────────────────────
  const getMeta = useCallback((id: string): SessionMeta => {
    return sessionMeta[id] ?? { pinned: false, tags: [] }
  }, [sessionMeta])

  // ── Debounced search ─────────────────────────────────────────────────────
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => setDebouncedSearch(search), 300)
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    }
  }, [search])

  // ── Filtered & sorted sessions ───────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return sessions
      .filter((s) => {
        if (!q) return true
        const meta = sessionMeta[s.id]
        const tagLabels = meta?.tags.map((tid) => AVAILABLE_TAGS.find((t) => t.id === tid)?.label ?? '').join(' ') ?? ''
        return (
          s.name.toLowerCase().includes(q) ||
          s.model.toLowerCase().includes(q) ||
          tagLabels.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        // Pinned always on top
        const aPinned = sessionMeta[a.id]?.pinned ? 1 : 0
        const bPinned = sessionMeta[b.id]?.pinned ? 1 : 0
        if (aPinned !== bPinned) return bPinned - aPinned

        switch (sortBy) {
          case 'updatedAt':
            return b.updatedAt - a.updatedAt
          case 'createdAt':
            return b.createdAt - a.createdAt
          case 'name':
            return a.name.localeCompare(b.name)
          case 'messageCount':
            return b.messageCount - a.messageCount
          default:
            return 0
        }
      })
  }, [sessions, debouncedSearch, sortBy, sessionMeta])

  // ── Quick stats ──────────────────────────────────────────────────────────
  const totalSessions = sessions.length
  const totalMessages = sessions.reduce((acc, s) => acc + s.messageCount, 0)
  const pinnedCount = Object.values(sessionMeta).filter((m) => m.pinned).length

  // ── Handlers ─────────────────────────────────────────────────────────────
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
    setSessionMeta((prev) => ({ ...prev, [newSession.id]: { pinned: false, tags: [] } }))
  }, [addSession, selectedModel, t])

  const formatTime = useCallback((ts: number) => {
    try {
      return formatDistanceToNow(ts, { addSuffix: true })
    } catch {
      const d = new Date(ts)
      return d.toLocaleDateString()
    }
  }, [])

  const formatDate = useCallback((ts: number) => {
    try {
      return format(ts, 'PPpp')
    } catch {
      return new Date(ts).toLocaleString()
    }
  }, [])

  const startRename = useCallback((id: string, currentName: string) => {
    setRenamingId(id)
    setRenameValue(currentName)
    setTimeout(() => renameInputRef.current?.select(), 50)
  }, [])

  const confirmRename = useCallback(() => {
    setRenamingId(null)
  }, [])

  const cancelRename = useCallback(() => {
    setRenamingId(null)
    setRenameValue('')
  }, [])

  const handleRenameKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') confirmRename()
      else if (e.key === 'Escape') cancelRename()
    },
    [confirmRename, cancelRename]
  )

  const togglePin = useCallback((id: string) => {
    setSessionMeta((prev) => ({
      ...prev,
      [id]: { ...prev[id], pinned: !prev[id]?.pinned, tags: prev[id]?.tags ?? [] },
    }))
  }, [])

  const toggleTag = useCallback((sessionId: string, tagId: string) => {
    setSessionMeta((prev) => {
      const existing = prev[sessionId] ?? { pinned: false, tags: [] }
      const has = existing.tags.includes(tagId)
      return {
        ...prev,
        [sessionId]: {
          ...existing,
          tags: has ? existing.tags.filter((t) => t !== tagId) : [...existing.tags, tagId],
        },
      }
    })
  }, [])

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filtered.map((s) => s.id)))
    }
  }, [selectedIds.size, filtered])

  const handleBulkDelete = useCallback(() => {
    selectedIds.forEach((id) => deleteSession(id))
    setSelectedIds(new Set())
    setBatchMode(false)
    setBulkDeleteOpen(false)
  }, [selectedIds, deleteSession])

  const exportSessionAsMarkdown = useCallback(
    (sessionId: string) => {
      const session = sessions.find((s) => s.id === sessionId)
      if (!session) return

      const sessionMessages = messages[sessionId] ?? []
      const meta = sessionMeta[sessionId]
      const tagLabels =
        meta?.tags
          .map((tid) => AVAILABLE_TAGS.find((t) => t.id === tid)?.label)
          .filter(Boolean)
          .join(', ') ?? 'None'

      let md = `# ${session.name}\n\n`
      md += `- **Model**: ${session.model}\n`
      md += `- **Created**: ${formatDate(session.createdAt)}\n`
      md += `- **Updated**: ${formatDate(session.updatedAt)}\n`
      md += `- **Messages**: ${session.messageCount}\n`
      md += `- **Tags**: ${tagLabels}\n`
      md += `- **Pinned**: ${meta?.pinned ? 'Yes' : 'No'}\n\n`
      md += `---\n\n`

      if (sessionMessages.length === 0) {
        md += `*No messages in this session.*\n`
      } else {
        sessionMessages.forEach((msg) => {
          const roleLabel = msg.role === 'user' ? 'User' : msg.role === 'assistant' ? 'Assistant' : 'System'
          md += `### ${roleLabel}\n\n${msg.content}\n\n`
          if (msg.toolActivities && msg.toolActivities.length > 0) {
            md += `**Tool Activities:**\n\n`
            msg.toolActivities.forEach((tool) => {
              md += `- \`${tool.name}\` — ${tool.status}${tool.output ? `\n  > ${tool.output}` : ''}\n`
            })
            md += `\n`
          }
          md += `---\n\n`
        })
      }

      const blob = new Blob([md], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${session.name.replace(/[^a-zA-Z0-9]/g, '_')}.md`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    },
    [sessions, messages, sessionMeta, formatDate]
  )

  // ── Detail session ───────────────────────────────────────────────────────
  const detailSession = detailSessionId ? sessions.find((s) => s.id === detailSessionId) : null
  const detailMeta = detailSessionId ? sessionMeta[detailSessionId] : null

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-full flex flex-col p-4 gap-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-hermes-gold">{t('sessions.title')}</h2>
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setBatchMode(!batchMode)
                    setSelectedIds(new Set())
                  }}
                  className={`h-8 px-2 ${batchMode ? 'text-hermes-gold bg-hermes-gold/10' : 'text-muted-foreground hover:text-hermes-cornsilk'}`}
                >
                  <CheckSquare className="w-4 h-4 mr-1" />
                  {batchMode ? t('btn.done') : t('btn.select')}
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-hermes-surface border-hermes-border text-hermes-cornsilk">
                {batchMode ? t('sessions.exitBatch') : t('sessions.batchSelect')}
              </TooltipContent>
            </Tooltip>
            <Button
              onClick={handleNewSession}
              size="sm"
              className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8 transition-all duration-200 hover:shadow-md hover:shadow-hermes-gold/20"
            >
              <Plus className="w-4 h-4 mr-1" /> {t('sessions.new')}
            </Button>
          </div>
        </div>

        {/* Quick stats bar */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-hermes-surface border border-hermes-border rounded-lg px-3 py-2 flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-hermes-gold flex-shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-hermes-cornsilk">{totalSessions}</div>
              <div className="text-[11px] text-muted-foreground">{t('sessions.sessions')}</div>
            </div>
          </div>
          <div className="bg-hermes-surface border border-hermes-border rounded-lg px-3 py-2 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-hermes-teal flex-shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-hermes-cornsilk">{totalMessages}</div>
              <div className="text-[11px] text-muted-foreground">{t('sessions.messages')}</div>
            </div>
          </div>
          <div className="bg-hermes-surface border border-hermes-border rounded-lg px-3 py-2 flex items-center gap-2">
            <Zap className="w-4 h-4 text-hermes-warning flex-shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-hermes-cornsilk">
                {activeSessionId ? '1' : '0'}
              </div>
              <div className="text-[11px] text-muted-foreground">{t('sessions.active')}</div>
            </div>
          </div>
        </div>

        {/* Search + Sort + Pin indicator */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('sessions.searchPlaceholder')}
              className="pl-9 pr-8 bg-hermes-bg border-hermes-border focus:border-hermes-bronze text-hermes-cornsilk placeholder:text-gray-400 h-8 text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-cornsilk"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger className="w-[160px] h-8 text-xs bg-hermes-bg border-hermes-border text-hermes-cornsilk whitespace-nowrap">
              <ArrowUpDown className="w-3.5 h-3.5 mr-1 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-hermes-surface border-hermes-border">
              {Object.entries(SORT_LABELS).map(([key, label]) => (
                <SelectItem key={key} value={key} className="text-hermes-cornsilk focus:text-hermes-gold focus:bg-hermes-gold/10">
                  {t(label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Batch action bar */}
        <AnimatePresence>
          {batchMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 overflow-hidden"
            >
              <div className="flex items-center gap-2 flex-1">
                <Checkbox
                  checked={selectedIds.size === filtered.length && filtered.length > 0}
                  onCheckedChange={toggleSelectAll}
                  className="border-hermes-border data-[state=checked]:bg-hermes-gold data-[state=checked]:border-hermes-gold"
                />
                <span className="text-xs text-muted-foreground">
                  {selectedIds.size > 0 ? t('sessions.selected', { count: selectedIds.size }) : t('sessions.selectAll')}
                </span>
              </div>
              {selectedIds.size > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-hermes-error hover:text-hermes-error hover:bg-hermes-error/10"
                  onClick={() => setBulkDeleteOpen(true)}
                >
                  <Trash2Icon className="w-3.5 h-3.5 mr-1" />
                  {t('btn.delete')} ({selectedIds.size})
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pinned indicator */}
        {pinnedCount > 0 && (
          <div className="flex items-center gap-1.5 text-[11px] text-hermes-gold/70">
            <Pin className="w-3 h-3" />
            <span>{t('sessions.pinnedSessions', { count: pinnedCount, plural: pinnedCount > 1 ? 's' : '' })}</span>
          </div>
        )}

        {/* Session list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 min-h-0">
          <AnimatePresence mode="popLayout">
            {filtered.map((session) => {
              const isActive = activeSessionId === session.id
              const isPinned = sessionMeta[session.id]?.pinned ?? false
              const tags = sessionMeta[session.id]?.tags ?? []
              const isSelected = selectedIds.has(session.id)
              const isRenaming = renamingId === session.id

              return (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  layout
                  className={`
                    group relative flex items-start gap-2 p-3 rounded-lg cursor-pointer border
                    hover-lift hover-glow press-effect
                    ${isActive
                      ? 'bg-hermes-surface border-hermes-bronze/40 shadow-sm'
                      : 'border-hermes-border/50 hover:bg-hermes-surface/50'
                    }
                    ${isPinned ? 'border-l-[3px] border-l-hermes-gold ring-1 ring-hermes-gold/15' : ''}
                  `}
                  onClick={() => {
                    if (batchMode) {
                      toggleSelect(session.id)
                    } else {
                      setActiveSession(session.id)
                    }
                  }}
                >
                  {/* Checkbox or Icon */}
                  {batchMode ? (
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleSelect(session.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1 border-hermes-border data-[state=checked]:bg-hermes-gold data-[state=checked]:border-hermes-gold flex-shrink-0"
                    />
                  ) : (
                      <div className="relative flex-shrink-0 mt-0.5">
                      <MessageSquare
                        className={`w-5 h-5 ${isActive ? 'text-hermes-gold' : 'text-muted-foreground'}`}
                      />
                      {isActive && (
                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-hermes-success rounded-full animate-pulse-dot border-2 border-hermes-surface" />
                      )}
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      {isRenaming ? (
                        <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
                          <Input
                            ref={renameInputRef}
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={handleRenameKeyDown}
                            className="h-6 text-xs bg-hermes-bg border-hermes-bronze text-hermes-cornsilk py-0 px-2"
                            autoFocus
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-5 w-5 p-0 text-hermes-success hover:text-hermes-success"
                            onClick={(e) => {
                              e.stopPropagation()
                              confirmRename()
                            }}
                          >
                            <Check className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-5 w-5 p-0 text-muted-foreground hover:text-hermes-error"
                            onClick={(e) => {
                              e.stopPropagation()
                              cancelRename()
                            }}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <span
                          className={`text-sm font-medium truncate ${isActive ? 'text-hermes-gold' : 'text-hermes-cornsilk'}`}
                          onDoubleClick={(e) => {
                            e.stopPropagation()
                            startRename(session.id, session.name)
                          }}
                          title={t('sessions.doubleClickRename')}
                        >
                          {isPinned && (
                            <Pin className="w-3 h-3 inline-block mr-1 text-hermes-gold -mt-0.5" />
                          )}
                          {session.name}
                        </span>
                      )}
                      {!isRenaming && !batchMode && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-hermes-cornsilk flex-shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-hermes-surface border-hermes-border">
                            <DropdownMenuItem
                              className="text-hermes-cornsilk focus:text-hermes-gold focus:bg-hermes-gold/10"
                              onSelect={(e) => {
                                e.preventDefault()
                                startRename(session.id, session.name)
                              }}
                            >
                              <Pencil className="w-4 h-4 mr-2" /> {t('sessions.rename')}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-hermes-cornsilk focus:text-hermes-gold focus:bg-hermes-gold/10"
                              onSelect={(e) => {
                                e.preventDefault()
                                togglePin(session.id)
                              }}
                            >
                              {isPinned ? (
                                <>
                                  <PinOff className="w-4 h-4 mr-2" /> {t('sessions.unpin')}
                                </>
                              ) : (
                                <>
                                  <Pin className="w-4 h-4 mr-2" /> {t('sessions.pinToTop')}
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-hermes-cornsilk focus:text-hermes-gold focus:bg-hermes-gold/10"
                              onSelect={(e) => {
                                e.preventDefault()
                                setTagPickerFor(session.id)
                              }}
                            >
                              <Tag className="w-4 h-4 mr-2" /> {t('sessions.manageTags')}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-hermes-cornsilk focus:text-hermes-gold focus:bg-hermes-gold/10"
                              onSelect={(e) => {
                                e.preventDefault()
                                setDetailSessionId(session.id)
                              }}
                            >
                              <Hash className="w-4 h-4 mr-2" /> {t('sessions.viewDetails')}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-hermes-cornsilk focus:text-hermes-gold focus:bg-hermes-gold/10"
                              onSelect={(e) => {
                                e.preventDefault()
                                exportSessionAsMarkdown(session.id)
                              }}
                            >
                              <Download className="w-4 h-4 mr-2" /> {t('sessions.exportMarkdown')}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-hermes-border" />
                            <DropdownMenuItem
                              className="text-hermes-error focus:text-hermes-error focus:bg-hermes-error/10"
                              onSelect={(e) => {
                                e.preventDefault()
                                setDeleteTarget(session.id)
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-2" /> {t('btn.delete')}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>

                    {/* Tags row */}
                    {tags.length > 0 && (
                      <div className="flex items-center gap-1 mt-1 flex-wrap">
                        {tags.map((tagId) => {
                          const tagDef = AVAILABLE_TAGS.find((t) => t.id === tagId)
                          if (!tagDef) return null
                          return (
                            <span
                              key={tagId}
                            className="inline-flex items-center text-[10px] px-1.5 py-0 rounded-full border gap-0.5"
                              style={{
                                borderColor: `${tagDef.color}40`,
                                backgroundColor: `${tagDef.color}15`,
                                color: tagDef.color,
                              }}
                            >
                              {tagDef.label}
                            </span>
                          )
                        })}
                      </div>
                    )}

                    {/* Meta row */}
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant="outline" className="text-[11px] border-hermes-border text-muted-foreground h-4">
                        {session.messageCount} {t('sessions.msgs')}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Bot className="w-3 h-3" /> {session.model.length > 16 ? session.model.slice(0, 16) + '...' : session.model}
                      </span>
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatTime(session.updatedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Hover detail button */}
                  {!batchMode && !isRenaming && (
                    <button
                      className="absolute top-1.5 right-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-hermes-teal transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation()
                        setDetailSessionId(session.id)
                      }}
                      title={t('sessions.viewDetails')}
                    >
                      <Hash className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Empty state */}
          {filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-hermes-surface border border-hermes-border flex items-center justify-center mb-4">
                <Inbox className="w-8 h-8 text-muted-foreground/50" />
              </div>
              {sessions.length === 0 ? (
                <>
                  <p className="text-hermes-cornsilk text-sm font-medium mb-1">{t('sessions.noSessions')}</p>
                  <p className="text-muted-foreground text-xs mb-4 max-w-[200px]">
                    {t('sessions.startNew')}
                  </p>
                  <Button
                    onClick={handleNewSession}
                    size="sm"
                    className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8"
                  >
                    <Plus className="w-4 h-4 mr-1" /> {t('sessions.createSession')}
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-hermes-cornsilk text-sm font-medium mb-1">{t('sessions.noMatching')}</p>
                  <p className="text-muted-foreground text-xs mb-4 max-w-[200px]">
                    {t('sessions.adjustSearch')}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearch('')}
                    className="text-hermes-teal hover:text-hermes-teal hover:bg-hermes-teal/10 h-8"
                  >
                    {t('sessions.clearSearch')}
                  </Button>
                </>
              )}
            </motion.div>
          )}
        </div>

        {/* ── Delete Confirmation (single) ───────────────────────────────── */}
        <AlertDialog
          open={!!deleteTarget}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null)
          }}
        >
          <AlertDialogContent className="bg-hermes-surface border-hermes-border">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-hermes-gold">{t('sessions.deleteSession')}</AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                {t('sessions.deleteConfirm', { name: sessions.find((s) => s.id === deleteTarget)?.name || '' })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-hermes-bg border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface">
                {t('btn.cancel')}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (deleteTarget) {
                    deleteSession(deleteTarget)
                    setDeleteTarget(null)
                  }
                }}
                className="bg-hermes-error text-white hover:bg-hermes-error/90"
              >
                {t('btn.delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* ── Bulk Delete Confirmation ───────────────────────────────────── */}
        <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
          <AlertDialogContent className="bg-hermes-surface border-hermes-border">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-hermes-gold">Delete {selectedIds.size} Session{selectedIds.size > 1 ? 's' : ''}</AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                Are you sure you want to delete {selectedIds.size} session{selectedIds.size > 1 ? 's' : ''}? All associated messages will be permanently removed. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-hermes-bg border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface">
                {t('btn.cancel')}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleBulkDelete}
                className="bg-hermes-error text-white hover:bg-hermes-error/90"
              >
                {t('btn.delete')} ({selectedIds.size})
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* ── Session Detail Dialog ──────────────────────────────────────── */}
        <Dialog
          open={!!detailSessionId}
          onOpenChange={(open) => {
            if (!open) setDetailSessionId(null)
          }}
        >
          <DialogContent className="bg-hermes-surface border-hermes-border max-w-md">
            {detailSession && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-hermes-gold flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    {detailSession.name}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  {/* Active indicator */}
                  {activeSessionId === detailSession.id && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-hermes-success/10 border border-hermes-success/20">
                      <span className="w-2 h-2 bg-hermes-success rounded-full animate-pulse-dot" />
                      <span className="text-sm text-hermes-success font-medium">{t('sessions.currentlyActive')}</span>
                    </div>
                  )}

                  {/* Detail grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-hermes-bg border border-hermes-border rounded-lg px-3 py-2.5">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Bot className="w-3.5 h-3.5 text-hermes-teal" />
                        <span className="text-[11px] text-muted-foreground">{t('chat.model')}</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk font-medium">{detailSession.model}</span>
                    </div>
                    <div className="bg-hermes-bg border border-hermes-border rounded-lg px-3 py-2.5">
                      <div className="flex items-center gap-1.5 mb-1">
                        <MessageSquare className="w-3.5 h-3.5 text-hermes-gold" />
                        <span className="text-[11px] text-muted-foreground">{t('sessions.messages')}</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk font-medium">{detailSession.messageCount}</span>
                    </div>
                    <div className="bg-hermes-bg border border-hermes-border rounded-lg px-3 py-2.5">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Calendar className="w-3.5 h-3.5 text-hermes-success" />
                        <span className="text-[11px] text-muted-foreground">{t('sessions.created')}</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk font-medium">{formatDate(detailSession.createdAt)}</span>
                    </div>
                    <div className="bg-hermes-bg border border-hermes-border rounded-lg px-3 py-2.5">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Clock className="w-3.5 h-3.5 text-hermes-warning" />
                        <span className="text-[11px] text-muted-foreground">{t('sessions.updated')}</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk font-medium">{formatDate(detailSession.updatedAt)}</span>
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{t('sessions.tags')}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABLE_TAGS.map((tagDef) => {
                        const hasTag = detailMeta?.tags?.includes(tagDef.id) ?? false
                        return (
                          <button
                            key={tagDef.id}
                            onClick={() => toggleTag(detailSession.id, tagDef.id)}
                            className={`
                              inline-flex items-center text-[11px] px-2.5 py-1 rounded-full border transition-all
                              ${hasTag
                                ? 'border-opacity-60'
                                : 'border-hermes-border opacity-50 hover:opacity-80'
                              }
                            `}
                            style={{
                              borderColor: hasTag ? tagDef.color : undefined,
                              backgroundColor: hasTag ? `${tagDef.color}15` : 'transparent',
                              color: hasTag ? tagDef.color : undefined,
                            }}
                          >
                            {hasTag && <Check className="w-3 h-3 mr-1" />}
                            {tagDef.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-hermes-border">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 text-hermes-cornsilk hover:bg-hermes-gold/10 hover:text-hermes-gold h-8"
                      onClick={() => togglePin(detailSession.id)}
                    >
                      {detailMeta?.pinned ? (
                        <>
                          <PinOff className="w-4 h-4 mr-1" /> {t('sessions.unpin')}
                        </>
                      ) : (
                        <>
                          <Pin className="w-4 h-4 mr-1" /> {t('sessions.pinToTop')}
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 text-hermes-cornsilk hover:bg-hermes-teal/10 hover:text-hermes-teal h-8"
                      onClick={() => exportSessionAsMarkdown(detailSession.id)}
                    >
                      <Download className="w-4 h-4 mr-1" /> Export
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 text-hermes-error hover:bg-hermes-error/10 h-8"
                      onClick={() => {
                        setDetailSessionId(null)
                        setDeleteTarget(detailSession.id)
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* ── Tag Picker Dialog ──────────────────────────────────────────── */}
        <Dialog
          open={!!tagPickerFor}
          onOpenChange={(open) => {
            if (!open) setTagPickerFor(null)
          }}
        >
          <DialogContent className="bg-hermes-surface border-hermes-border max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-hermes-gold flex items-center gap-2">
                <Tag className="w-5 h-5" />
                {t('sessions.manageTags')}
              </DialogTitle>
            </DialogHeader>
            {tagPickerFor && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Add or remove tags for &quot;{sessions.find((s) => s.id === tagPickerFor)?.name}&quot;
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {AVAILABLE_TAGS.map((tagDef) => {
                    const hasTag = sessionMeta[tagPickerFor]?.tags?.includes(tagDef.id) ?? false
                    return (
                      <button
                        key={tagDef.id}
                        onClick={() => toggleTag(tagPickerFor, tagDef.id)}
                        className={`
                          flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm transition-all
                          ${hasTag ? 'border-opacity-60' : 'border-hermes-border hover:border-hermes-bronze/50'}
                        `}
                        style={{
                          borderColor: hasTag ? tagDef.color : undefined,
                          backgroundColor: hasTag ? `${tagDef.color}10` : 'transparent',
                        }}
                      >
                        <span
                          className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                          style={{
                            borderColor: tagDef.color,
                            backgroundColor: hasTag ? tagDef.color : 'transparent',
                          }}
                        >
                          {hasTag && <Check className="w-2.5 h-2.5 text-hermes-bg" />}
                        </span>
                        <span className={hasTag ? '' : 'text-muted-foreground'} style={hasTag ? { color: tagDef.color } : undefined}>{tagDef.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  )
}

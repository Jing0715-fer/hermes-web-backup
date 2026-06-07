'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain,
  Save,
  FileText,
  User,
  Database,
  Search,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Pin,
  PinOff,
  Clock,
  HardDrive,
  Zap,
  BookOpen,
  Shield,
  FolderOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDistanceToNow } from 'date-fns'

// ─── Types ────────────────────────────────────────────────────────

type MemoryType = 'user' | 'memory' | 'system' | 'custom'

interface MemoryEntry {
  id: string
  name: string
  type: MemoryType
  content: string
  updatedAt: number
  createdAt: number
  pinned: boolean
  size: number // in bytes
}

const MAX_MEMORY_SIZE = 10240 // 10KB simulated limit

// ─── Helpers ──────────────────────────────────────────────────────

const TYPE_CONFIG: Record<
  MemoryType,
  { icon: typeof Brain; label: string; color: string; bgColor: string; borderColor: string }
> = {
  user: {
    icon: User,
    label: 'User',
    color: 'text-hermes-gold',
    bgColor: 'bg-hermes-gold/10',
    borderColor: 'border-hermes-gold/30',
  },
  memory: {
    icon: Brain,
    label: 'Memory',
    color: 'text-hermes-teal',
    bgColor: 'bg-hermes-teal/10',
    borderColor: 'border-hermes-teal/30',
  },
  system: {
    icon: Shield,
    label: 'System',
    color: 'text-hermes-warning',
    bgColor: 'bg-hermes-warning/10',
    borderColor: 'border-hermes-warning/30',
  },
  custom: {
    icon: FolderOpen,
    label: 'Custom',
    color: 'text-hermes-success',
    bgColor: 'bg-hermes-success/10',
    borderColor: 'border-hermes-success/30',
  },
}

function formatRelativeTime(timestamp: number): string {
  try {
    return formatDistanceToNow(timestamp, { addSuffix: true })
  } catch {
    return new Date(timestamp).toLocaleDateString()
  }
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

// ─── Component ────────────────────────────────────────────────────

export function MemoryPanel() {
  const [memories, setMemories] = useState<MemoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | MemoryType>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<MemoryType>('custom')
  const [newContent, setNewContent] = useState('')

  // ─── Load Data ────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetch('/api/memory')
      .then((res) => {
        if (!res.ok) throw new Error(`API error: ${res.status}`)
        return res.json()
      })
      .then(
        (data: {
          memories: {
            id: string
            name: string
            type: MemoryType
            content: string
            size: number
            updatedAt: number
            createdAt: number
          }[]
        }) => {
          if (cancelled) return
          const mapped: MemoryEntry[] = (data.memories || []).map((m) => ({
            id: m.id,
            name: m.name,
            type: m.type,
            content: m.content,
            size: m.size,
            updatedAt: m.updatedAt,
            createdAt: m.createdAt,
            pinned: m.type === 'memory' || m.type === 'user',
          }))
          setMemories(mapped)
        }
      )
      .catch((err: Error) => {
        if (cancelled) return
        setError(err.message)
        setMemories([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // ─── Computed ───────────────────────────────────────────────

  const filteredMemories = useMemo(() => {
    let result = memories

    // Filter by type
    if (filterType !== 'all') {
      result = result.filter((m) => m.type === filterType)
    }

    // Filter by search
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.content.toLowerCase().includes(q)
      )
    }

    // Sort: pinned first, then by updatedAt descending
    return [...result].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return b.updatedAt - a.updatedAt
    })
  }, [memories, filterType, search])

  const totalSize = useMemo(
    () => memories.reduce((acc, m) => acc + m.size, 0),
    [memories]
  )

  const usagePercent = useMemo(
    () => Math.min((totalSize / MAX_MEMORY_SIZE) * 100, 100),
    [totalSize]
  )

  // ─── Handlers ───────────────────────────────────────────────

  const startEdit = useCallback((entry: MemoryEntry) => {
    setEditingId(entry.id)
    setEditContent(entry.content)
  }, [])

  const cancelEdit = useCallback(() => {
    setEditingId(null)
    setEditContent('')
  }, [])

  const saveEdit = useCallback(() => {
    if (!editingId) return
    setMemories((prev) =>
      prev.map((m) =>
        m.id === editingId
          ? {
              ...m,
              content: editContent,
              updatedAt: Date.now(),
              size: new Blob([editContent]).size,
            }
          : m
      )
    )
    setEditingId(null)
    setEditContent('')
  }, [editingId, editContent])

  const deleteMemory = useCallback(
    (id: string) => {
      setMemories((prev) => prev.filter((m) => m.id !== id))
      if (editingId === id) cancelEdit()
    },
    [editingId, cancelEdit]
  )

  const togglePin = useCallback((id: string) => {
    setMemories((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, pinned: !m.pinned } : m
      )
    )
  }, [])

  const addMemory = useCallback(() => {
    if (!newName.trim() || !newContent.trim()) return
    const entry: MemoryEntry = {
      id: `mem-${Date.now()}`,
      name: newName.trim().endsWith('.md')
        ? newName.trim()
        : `${newName.trim()}.md`,
      type: newType,
      content: newContent,
      updatedAt: Date.now(),
      createdAt: Date.now(),
      pinned: false,
      size: new Blob([newContent]).size,
    }
    setMemories((prev) => [entry, ...prev])
    setNewName('')
    setNewContent('')
    setNewType('custom')
    setAddDialogOpen(false)
  }, [newName, newContent, newType])

  const handleEditKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        saveEdit()
      } else if (e.key === 'Escape') {
        cancelEdit()
      }
    },
    [saveEdit, cancelEdit]
  )

  // ─── Render ─────────────────────────────────────────────────

  return (
    <div className="h-full flex flex-col p-4">
      {/* ── Header + Add Memory Dialog ── */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold flex items-center gap-2">
          <Brain className="w-5 h-5" />
          Memory
        </h2>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Memory
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-hermes-surface border-hermes-border sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-hermes-gold">
                Add New Memory
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Create a new memory entry. It will be stored persistently.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground mb-1.5 block">
                    Name
                  </label>
                  <Input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. project-notes"
                    className="bg-hermes-bg border-hermes-border focus:border-hermes-bronze text-hermes-cornsilk placeholder:text-muted-foreground"
                  />
                </div>
                <div className="w-32">
                  <label className="text-xs text-muted-foreground mb-1.5 block">
                    Type
                  </label>
                  <Select
                    value={newType}
                    onValueChange={(v) => setNewType(v as MemoryType)}
                  >
                    <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-hermes-surface border-hermes-border">
                      <SelectItem
                        value="user"
                        className="text-hermes-cornsilk focus:text-hermes-gold"
                      >
                        <span className="flex items-center gap-2">
                          <User className="w-3 h-3 text-hermes-gold" /> User
                        </span>
                      </SelectItem>
                      <SelectItem
                        value="memory"
                        className="text-hermes-cornsilk focus:text-hermes-gold"
                      >
                        <span className="flex items-center gap-2">
                          <Brain className="w-3 h-3 text-hermes-teal" /> Memory
                        </span>
                      </SelectItem>
                      <SelectItem
                        value="system"
                        className="text-hermes-cornsilk focus:text-hermes-gold"
                      >
                        <span className="flex items-center gap-2">
                          <Shield className="w-3 h-3 text-hermes-warning" />{' '}
                          System
                        </span>
                      </SelectItem>
                      <SelectItem
                        value="custom"
                        className="text-hermes-cornsilk focus:text-hermes-gold"
                      >
                        <span className="flex items-center gap-2">
                          <FolderOpen className="w-3 h-3 text-hermes-success" />{' '}
                          Custom
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">
                  Content
                </label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write your memory content in Markdown..."
                  rows={8}
                  className="w-full p-3 rounded-lg bg-hermes-bg border border-hermes-border focus:border-hermes-bronze text-sm text-hermes-cornsilk font-mono resize-y outline-none placeholder:text-muted-foreground"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setAddDialogOpen(false)}
                className="border-hermes-border text-muted-foreground"
              >
                Cancel
              </Button>
              <Button
                onClick={addMemory}
                disabled={!newName.trim() || !newContent.trim()}
                className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold"
              >
                <Plus className="w-4 h-4 mr-1" /> Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* ── Memory Usage Indicator ── */}
      <Card className="bg-hermes-surface border-hermes-border mb-4 hover-lift hover-glow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-hermes-teal" />
              <span className="text-xs font-medium text-hermes-cornsilk">
                Memory Usage
              </span>
            </div>
            <span className="text-xs font-medium text-hermes-cornsilk">
              {formatByteSize(totalSize)} / {formatByteSize(MAX_MEMORY_SIZE)}
            </span>
          </div>
          <Progress
            value={usagePercent}
            className="h-2.5 bg-hermes-border memory-progress"
          />
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <FileText className="w-3 h-3" />
                {memories.length} entries
              </span>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Pin className="w-3 h-3" />
                {memories.filter((m) => m.pinned).length} pinned
              </span>
              <Separator
                orientation="vertical"
                className="h-3 bg-hermes-border"
              />
              <span className="text-[11px] text-muted-foreground">
                User: {memories.filter((m) => m.type === 'user').length}, System:{' '}
                {memories.filter((m) => m.type === 'system').length}
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Zap className="w-3 h-3 text-hermes-gold" />
              {usagePercent.toFixed(0)}% used
            </span>
          </div>
        </CardContent>
      </Card>

      {/* ── Search + Filter ── */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search memories..."
            className="pl-9 bg-hermes-bg border-hermes-border focus:border-hermes-bronze text-hermes-cornsilk placeholder:text-gray-400 h-8 text-xs"
          />
        </div>
      </div>

      {/* ── Filter Tabs ── */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {(['all', 'user', 'memory', 'system'] as const).map((type) => {
          const isActive = filterType === type
          const count =
            type === 'all'
              ? memories.length
              : memories.filter((m) => m.type === type).length
          const config = type !== 'all' ? TYPE_CONFIG[type] : null
          const Icon = config?.icon ?? BookOpen
          return (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium
                transition-all duration-150 whitespace-nowrap
                ${
                  isActive
                    ? 'bg-hermes-gold/15 text-hermes-gold border border-hermes-gold/30'
                    : 'bg-hermes-surface text-muted-foreground border border-hermes-border hover:text-hermes-cornsilk hover:border-hermes-bronze/40'
                }
              `}
            >
              <Icon className="w-3 h-3" />
              {type === 'all' ? 'All' : config?.label}
              <span
                className={`
                  ml-0.5 px-1.5 py-0 rounded-full text-[10px]
                  ${
                    isActive
                      ? 'bg-hermes-gold/20 text-hermes-gold'
                      : 'bg-hermes-bg text-muted-foreground'
                  }
                `}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Memory Entries ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 min-h-0 mb-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Brain className="w-10 h-10 text-hermes-gold/40 animate-pulse mb-3" />
            <p className="text-sm text-muted-foreground">Loading memories...</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredMemories.map((entry) => {
              const config = TYPE_CONFIG[entry.type]
              const TypeIcon = config.icon
              const isEditing = editingId === entry.id

              return (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card
                    className={`
                      bg-hermes-surface border-hermes-border overflow-hidden
                      hover-lift hover-glow cursor-pointer transition-all duration-200
                      ${
                        entry.type === 'user'
                          ? 'border-l-[3px] border-l-hermes-gold'
                          : entry.type === 'memory'
                            ? 'border-l-[3px] border-l-hermes-teal'
                            : entry.type === 'system'
                              ? 'border-l-[3px] border-l-hermes-warning'
                              : ''
                      }
                      ${entry.pinned ? 'border-hermes-gold/20' : ''}
                    `}
                  >
                    {/* Card Header */}
                    <div className="flex items-center gap-2 px-4 pt-3 pb-2">
                      {/* Type Icon */}
                      <div
                        className={`
                          w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0
                          ${config.bgColor} ${config.borderColor} border
                        `}
                      >
                        <TypeIcon
                          className={`w-3.5 h-3.5 ${config.color}`}
                        />
                      </div>

                      {/* Name & Badge */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-hermes-cornsilk truncate">
                            {entry.name}
                          </span>
                          <Badge
                            className={`
                              text-[10px] px-1.5 py-0 border rounded-md font-medium text-white
                              ${config.bgColor} ${config.borderColor}
                            `}
                            variant="outline"
                          >
                            {config.label}
                          </Badge>
                          {entry.pinned && (
                            <Pin className="w-4 h-4 text-hermes-gold fill-hermes-gold flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {formatRelativeTime(entry.updatedAt)}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {formatByteSize(entry.size)}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            Modified {formatRelativeTime(entry.updatedAt)}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        {isEditing ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-error"
                              onClick={cancelEdit}
                            >
                              <X className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-hermes-success hover:text-hermes-success"
                              onClick={saveEdit}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        ) : (
                          <AlertDialog>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-cornsilk opacity-0 group-hover:opacity-100"
                                  style={{ opacity: undefined }}
                                >
                                  <Zap className="w-3.5 h-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="bg-hermes-surface border-hermes-border"
                              >
                                <DropdownMenuItem
                                  className="text-hermes-cornsilk focus:text-hermes-gold"
                                  onClick={() => startEdit(entry)}
                                >
                                  <Pencil className="w-4 h-4 mr-2" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-hermes-cornsilk focus:text-hermes-gold"
                                  onClick={() => togglePin(entry.id)}
                                >
                                  {entry.pinned ? (
                                    <>
                                      <PinOff className="w-4 h-4 mr-2" /> Unpin
                                    </>
                                  ) : (
                                    <>
                                      <Pin className="w-4 h-4 mr-2" /> Pin
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-hermes-border" />
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem
                                    className="text-hermes-error focus:text-hermes-error"
                                    onSelect={(e) => e.preventDefault()}
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                              </DropdownMenuContent>
                            </DropdownMenu>
                            <AlertDialogContent className="bg-hermes-surface border-hermes-border">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-hermes-gold">
                                  Delete Memory
                                </AlertDialogTitle>
                                <AlertDialogDescription className="text-muted-foreground">
                                  Are you sure you want to delete &quot;{entry.name}
                                  &quot;? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteMemory(entry.id)}
                                  className="bg-hermes-error text-white hover:bg-hermes-error/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="px-4 pb-3">
                      {isEditing ? (
                        <div className="relative">
                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            onKeyDown={handleEditKeyDown}
                            rows={6}
                            className="w-full p-3 rounded-lg bg-hermes-bg border border-hermes-bronze/40 text-sm text-hermes-cornsilk font-mono resize-y outline-none focus:border-hermes-bronze"
                            autoFocus
                          />
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-[11px] text-muted-foreground">
                              Ctrl+Enter to save, Esc to cancel
                            </span>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={cancelEdit}
                                className="h-6 text-[11px] border-hermes-border text-muted-foreground px-2"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={saveEdit}
                                className="h-6 text-[11px] bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold px-2"
                              >
                                <Save className="w-3 h-3 mr-1" /> Save
                              </Button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="p-3 rounded-lg bg-hermes-bg border border-hermes-border/50 cursor-pointer group/content"
                          onClick={() => startEdit(entry)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ')
                              startEdit(entry)
                          }}
                        >
                          <pre className="text-xs text-[#E0E0E0] whitespace-pre-wrap font-mono line-clamp-4 max-h-24 overflow-hidden">
                            {entry.content}
                          </pre>
                          <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground opacity-0 group-hover/content:opacity-100 transition-opacity">
                            <Pencil className="w-2.5 h-2.5" />
                            Click to edit
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}

        {/* ── Empty State ── */}
        {filteredMemories.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <Database className="w-10 h-10 text-hermes-border mb-3" />
            <p className="text-sm text-muted-foreground mb-1">
              No memories found
            </p>
            <p className="text-xs text-muted-foreground/60">
              {search || filterType !== 'all'
                ? 'Try adjusting your search or filter'
                : 'Add a new memory to get started'}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

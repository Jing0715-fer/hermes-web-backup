'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Clock,
  Plus,
  Play,
  Pause,
  Trash2,
  CheckCircle,
  AlertCircle,
  Timer,
  CalendarClock,
  History,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Type,
  Repeat,
  Zap,
  Search,
  X,
  Activity,
  TrendingUp,
  AlertTriangle,
  Layers,
  CircleDashed,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// --- Types ---

interface ExecutionRecord {
  id: string
  timestamp: string
  status: 'success' | 'error'
  duration: string
  output: string
}

interface CronTask {
  id: string
  name: string
  schedule: string
  enabled: boolean
  paused: boolean
  nextRun: string
  nextRunAt: number
  lastRun: string
  description: string
  skill?: string
  platform?: string
  lastStatus: 'success' | 'error' | null
  history: ExecutionRecord[]
  outputFiles?: string[]
  lastError?: string | null
}

type StatusFilter = 'all' | 'active' | 'paused' | 'error'
type ScheduleType = 'natural' | 'cron' | 'interval'

// --- Mock Data ---

const MOCK_HISTORY: Record<string, ExecutionRecord[]> = {
  '1': [
    { id: 'h1', timestamp: '2024-12-18 09:00:12', status: 'success', duration: '3.2s', output: 'Generated summary: 12 tech articles processed, 3 key trends identified...' },
    { id: 'h2', timestamp: '2024-12-17 09:00:08', status: 'success', duration: '2.8s', output: 'Generated summary: 8 tech articles processed, 2 key trends identified...' },
    { id: 'h3', timestamp: '2024-12-16 09:00:15', status: 'error', duration: '1.1s', output: 'Error: API rate limit exceeded. Retry suggested after 60 seconds.' },
    { id: 'h4', timestamp: '2024-12-15 09:00:10', status: 'success', duration: '4.1s', output: 'Generated summary: 15 tech articles processed, 5 key trends identified...' },
    { id: 'h5', timestamp: '2024-12-14 09:00:07', status: 'success', duration: '2.5s', output: 'Generated summary: 10 tech articles processed, 4 key trends identified...' },
  ],
  '2': [
    { id: 'h6', timestamp: '2024-12-18 06:00:22', status: 'success', duration: '12.5s', output: 'Backup completed: 342 files, 1.2GB total. Uploaded to remote storage.' },
    { id: 'h7', timestamp: '2024-12-18 00:00:18', status: 'success', duration: '11.8s', output: 'Backup completed: 340 files, 1.2GB total. Uploaded to remote storage.' },
    { id: 'h8', timestamp: '2024-12-17 18:00:20', status: 'success', duration: '13.1s', output: 'Backup completed: 339 files, 1.2GB total. Uploaded to remote storage.' },
    { id: 'h9', timestamp: '2024-12-17 12:00:25', status: 'error', duration: '5.3s', output: 'Error: Remote storage connection timeout. Files queued for retry.' },
  ],
  '3': [
    { id: 'h10', timestamp: '2024-12-18 09:45:00', status: 'success', duration: '0.8s', output: 'All 5 endpoints healthy. Response times: avg 45ms.' },
    { id: 'h11', timestamp: '2024-12-18 09:30:00', status: 'success', duration: '0.9s', output: 'All 5 endpoints healthy. Response times: avg 52ms.' },
  ],
  '4': [
    { id: 'h12', timestamp: '2024-12-13 17:00:30', status: 'success', duration: '8.2s', output: 'Weekly report generated: 47 tasks completed, 12 in progress, 3 blocked.' },
    { id: 'h13', timestamp: '2024-12-06 17:00:25', status: 'success', duration: '7.5s', output: 'Weekly report generated: 38 tasks completed, 15 in progress, 5 blocked.' },
  ],
  '5': [
    { id: 'h14', timestamp: '2024-12-15 03:00:10', status: 'success', duration: '5.4s', output: 'Cleaned 234 old entries. Freed 12MB of cache space.' },
  ],
  '6': [
    { id: 'h15', timestamp: '2024-12-18 08:00:05', status: 'error', duration: '2.1s', output: 'Error: Failed to connect to monitoring service. Timeout after 2000ms.' },
    { id: 'h16', timestamp: '2024-12-18 07:00:04', status: 'error', duration: '1.8s', output: 'Error: Authentication token expired for monitoring endpoint.' },
    { id: 'h17', timestamp: '2024-12-18 06:00:06', status: 'error', duration: '3.0s', output: 'Error: SSL certificate verification failed for https://monitor.api.' },
    { id: 'h18', timestamp: '2024-12-18 05:00:03', status: 'success', duration: '0.5s', output: 'Monitoring check passed. All services operational.' },
  ],
}

// Helper to generate a future timestamp
function futureTime(hours: number, minutes: number = 0): number {
  return Date.now() + hours * 3600000 + minutes * 60000
}

const MOCK_TASKS: CronTask[] = [
  {
    id: '1', name: 'Daily News Summary', schedule: '0 9 * * *', enabled: true, paused: false,
    nextRun: 'in 2 hours', nextRunAt: futureTime(2, 30), lastRun: '2 hours ago',
    description: 'Generate a daily summary of tech news from multiple RSS feeds',
    skill: 'Web Researcher', platform: 'Email', lastStatus: 'success', history: MOCK_HISTORY['1'],
  },
  {
    id: '2', name: 'Code Backup', schedule: '0 */6 * * *', enabled: true, paused: false,
    nextRun: 'in 5 minutes', nextRunAt: futureTime(0, 5), lastRun: '4 hours ago',
    description: 'Backup project code to remote storage with incremental sync',
    skill: 'Git Assistant', platform: 'Slack', lastStatus: 'success', history: MOCK_HISTORY['2'],
  },
  {
    id: '3', name: 'Health Check', schedule: '*/15 * * * *', enabled: true, paused: true,
    nextRun: 'Paused', nextRunAt: 0, description: 'Check API endpoints and service health every 15 minutes',
    skill: 'API Tester', platform: 'Discord', lastStatus: 'success', history: MOCK_HISTORY['3'],
  },
  {
    id: '4', name: 'Weekly Report', schedule: '0 17 * * 5', enabled: true, paused: false,
    nextRun: 'in 3 days', nextRunAt: futureTime(72), lastRun: '5 days ago',
    description: 'Generate weekly progress report with charts and metrics',
    skill: 'Data Analyst', platform: 'Email', lastStatus: 'success', history: MOCK_HISTORY['4'],
  },
  {
    id: '5', name: 'Memory Cleanup', schedule: '0 3 * * 0', enabled: false, paused: false,
    nextRun: 'Disabled', nextRunAt: 0, lastRun: 'Last Sunday 3:00 AM',
    description: 'Clean up old memory entries and caches on a weekly basis',
    lastStatus: null, history: MOCK_HISTORY['5'],
  },
  {
    id: '6', name: 'Server Monitor', schedule: '0 * * * *', enabled: true, paused: false,
    nextRun: 'in 45 minutes', nextRunAt: futureTime(0, 45),
    description: 'Monitor server health and alert on anomalies',
    skill: 'Security Scanner', platform: 'Slack', lastStatus: 'error', history: MOCK_HISTORY['6'],
  },
]

const SKILL_OPTIONS = ['None', 'Web Researcher', 'Code Generator', 'Data Analyst', 'API Tester', 'Git Assistant', 'Email Composer', 'Security Scanner']
const PLATFORM_OPTIONS = ['None', 'Slack', 'Discord', 'Email', 'Telegram', 'In-App']

// --- Helpers ---

function formatCountdown(ms: number): string {
  if (ms <= 0) return 'Now'
  const totalMinutes = Math.floor(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const days = Math.floor(hours / 24)
  const remainingHours = hours % 24

  if (days > 0) return `${days}d ${remainingHours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m`
  return 'Less than 1m'
}

function formatNextRun(isoString: string): string {
  const diff = new Date(isoString).getTime() - Date.now()
  if (diff <= 0) return 'Now'
  return formatCountdown(diff)
}

function formatLastRun(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime()
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

function getScheduleProgress(nextRunAt: number): number {
  // Returns 0-100 representing how close to execution (higher = closer)
  if (nextRunAt <= 0) return 0
  const now = Date.now()
  if (nextRunAt <= now) return 100
  // Assume max interval of 24h for progress calculation
  const maxInterval = 24 * 3600000
  const remaining = nextRunAt - now
  const elapsed = maxInterval - remaining
  return Math.min(100, Math.max(0, (elapsed / maxInterval) * 100))
}

// --- Main Component ---

export function CronPanel() {
  const [tasks, setTasks] = useState<CronTask[]>([])
  const [tasksLoading, setTasksLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [expandedTask, setExpandedTask] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [deleteTarget, setDeleteTarget] = useState<CronTask | null>(null)
  const [, setTick] = useState(0)

  // Load real cron jobs from API
  useEffect(() => {
    let cancelled = false
    fetch('/api/cron')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return
        const jobs = (data.jobs || []).map((j: any) => ({
          id: j.id,
          name: j.name || 'Unnamed Task',
          schedule: j.schedule || 'unknown',
          enabled: j.enabled !== false,
          paused: j.state === 'paused' || !j.enabled,
          nextRun: j.next_run_at ? formatNextRun(j.next_run_at) : 'N/A',
          nextRunAt: j.next_run_at ? new Date(j.next_run_at).getTime() : 0,
          lastRun: j.last_run_at ? formatLastRun(j.last_run_at) : 'Never',
          description: j.description || '',
          lastStatus: j.last_status || null,
          history: [],
          outputFiles: j.outputFiles || [],
          lastError: j.last_error || null,
        }))
        setTasks(jobs)
        setTasksLoading(false)
      })
      .catch(() => {
        if (!cancelled) {
          setTasks([])
          setTasksLoading(false)
        }
      })
    return () => { cancelled = true }
  }, [])

  // New task form state
  const [newTaskName, setNewTaskName] = useState('')
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [scheduleType, setScheduleType] = useState<ScheduleType>('natural')
  const [naturalInput, setNaturalInput] = useState('')
  const [cronInput, setCronInput] = useState('0 * * * *')
  const [intervalValue, setIntervalValue] = useState('60')
  const [newTaskSkill, setNewTaskSkill] = useState('None')
  const [newTaskPlatform, setNewTaskPlatform] = useState('None')

  // Tick every minute for countdown updates
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 60000)
    return () => clearInterval(interval)
  }, [])

  // --- Computed values ---

  const activeTasks = useMemo(() => tasks.filter(t => t.enabled && !t.paused), [tasks])
  const pausedTasks = useMemo(() => tasks.filter(t => t.paused), [tasks])
  const errorTasks = useMemo(() => tasks.filter(t => t.lastStatus === 'error'), [tasks])

  const filteredTasks = useMemo(() => {
    let result = tasks

    // Status filter
    if (statusFilter === 'active') result = result.filter(t => t.enabled && !t.paused)
    else if (statusFilter === 'paused') result = result.filter(t => t.paused || !t.enabled)
    else if (statusFilter === 'error') result = result.filter(t => t.lastStatus === 'error')

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        t =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.schedule.toLowerCase().includes(q) ||
          (t.skill && t.skill.toLowerCase().includes(q)) ||
          (t.platform && t.platform.toLowerCase().includes(q))
      )
    }

    return result
  }, [tasks, statusFilter, searchQuery])

  const successRate = useMemo(() => {
    const allHistory = tasks.flatMap(t => t.history)
    if (allHistory.length === 0) return 100
    const successes = allHistory.filter(h => h.status === 'success').length
    return Math.round((successes / allHistory.length) * 100)
  }, [tasks])

  const nextRunTime = useMemo(() => {
    const running = activeTasks.filter(t => t.nextRunAt > Date.now()).sort((a, b) => a.nextRunAt - b.nextRunAt)
    if (running.length === 0) return null
    return formatCountdown(running[0].nextRunAt - Date.now())
  }, [activeTasks])

  // --- Handlers ---

  const toggleTask = useCallback((id: string) => {
    setTasks(prev =>
      prev.map(t => t.id === id ? { ...t, enabled: !t.enabled, paused: !t.enabled ? false : t.paused } : t)
    )
  }, [])

  const togglePause = useCallback((id: string) => {
    setTasks(prev =>
      prev.map(t => t.id === id ? { ...t, paused: !t.paused, enabled: !t.paused ? true : t.enabled, nextRunAt: !t.paused ? 0 : futureTime(1) } : t)
    )
  }, [])

  const confirmDelete = useCallback(() => {
    if (!deleteTarget) return
    setTasks(prev => prev.filter(t => t.id !== deleteTarget.id))
    setDeleteTarget(null)
  }, [deleteTarget])

  const getScheduleDescription = () => {
    switch (scheduleType) {
      case 'natural':
        return naturalInput || 'Not specified'
      case 'cron':
        return `Cron: ${cronInput || '0 * * * *'}`
      case 'interval': {
        const map: Record<string, string> = { '5': 'every 5 minutes', '15': 'every 15 minutes', '30': 'every 30 minutes', '60': 'every hour', '360': 'every 6 hours', '720': 'every 12 hours', '1440': 'every 24 hours' }
        return map[intervalValue] || `every ${intervalValue} minutes`
      }
    }
  }

  const addTask = () => {
    if (!newTaskName.trim()) return
    const newTask: CronTask = {
      id: `task-${Date.now()}`,
      name: newTaskName.trim(),
      schedule: scheduleType === 'cron' ? (cronInput || '0 * * * *') : scheduleType === 'interval' ? `*/${Math.round(parseInt(intervalValue) / 60)} * * * *` : '0 * * * *',
      enabled: true,
      paused: false,
      nextRun: scheduleType === 'natural' && naturalInput ? 'Parsing schedule...' : 'Calculating...',
      nextRunAt: futureTime(1),
      description: newTaskDesc.trim() || 'Custom scheduled task',
      skill: newTaskSkill === 'None' ? undefined : newTaskSkill,
      platform: newTaskPlatform === 'None' ? undefined : newTaskPlatform,
      lastStatus: null,
      history: [],
    }
    setTasks(prev => [newTask, ...prev])
    setNewTaskName('')
    setNewTaskDesc('')
    setNaturalInput('')
    setCronInput('0 * * * *')
    setIntervalValue('60')
    setNewTaskSkill('None')
    setNewTaskPlatform('None')
    setDialogOpen(false)
  }

  // --- Filter tabs config ---

  const filterTabs: { value: StatusFilter; label: string; count: number; icon: React.ElementType; activeColor: string }[] = [
    { value: 'all', label: 'All', count: tasks.length, icon: Layers, activeColor: 'text-hermes-gold border-hermes-gold/30 bg-hermes-gold/10' },
    { value: 'active', label: 'Active', count: activeTasks.length, icon: Activity, activeColor: 'text-hermes-success border-hermes-success/30 bg-hermes-success/10' },
    { value: 'paused', label: 'Paused', count: pausedTasks.length + tasks.filter(t => !t.enabled && !t.paused).length, icon: CircleDashed, activeColor: 'text-hermes-warning border-hermes-warning/30 bg-hermes-warning/10' },
    { value: 'error', label: 'Error', count: errorTasks.length, icon: AlertTriangle, activeColor: 'text-hermes-error border-hermes-error/30 bg-hermes-error/10' },
  ]

  // --- Render ---

  return (
    <div className="h-full flex flex-col p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Cron Tasks</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <Button size="sm" className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8 press-effect" onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-1" /> New Task
          </Button>
          <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-hermes-gold">Create Scheduled Task</DialogTitle>
              <DialogDescription className="text-muted-foreground">Set up a new automated task</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Task Name</label>
                <Input
                  value={newTaskName}
                  onChange={e => setNewTaskName(e.target.value)}
                  placeholder="My scheduled task"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                <Textarea
                  value={newTaskDesc}
                  onChange={e => setNewTaskDesc(e.target.value)}
                  placeholder="What should this task do?"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk resize-none"
                  rows={2}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Schedule Type</label>
                <div className="flex gap-1.5">
                  {[
                    { value: 'natural' as const, label: 'Natural Language', icon: Type },
                    { value: 'cron' as const, label: 'Cron Expression', icon: Timer },
                    { value: 'interval' as const, label: 'Interval', icon: Repeat },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setScheduleType(opt.value)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        scheduleType === opt.value
                          ? 'bg-hermes-gold/20 text-hermes-gold border border-hermes-gold/30'
                          : 'bg-hermes-bg text-muted-foreground border border-hermes-border hover:text-hermes-cornsilk'
                      }`}
                    >
                      <opt.icon className="w-3 h-3" />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {scheduleType === 'natural' && (
                  <motion.div key="natural" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>
                    <label className="text-xs text-muted-foreground mb-1 block">Schedule Description</label>
                    <Input
                      value={naturalInput}
                      onChange={e => setNaturalInput(e.target.value)}
                      placeholder="e.g., every day at 9am"
                      className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                    />
                  </motion.div>
                )}
                {scheduleType === 'cron' && (
                  <motion.div key="cron" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>
                    <label className="text-xs text-muted-foreground mb-1 block">Cron Expression</label>
                    <Input
                      value={cronInput}
                      onChange={e => setCronInput(e.target.value)}
                      placeholder="0 * * * *"
                      className="bg-hermes-bg border-hermes-border text-hermes-cornsilk font-mono"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">Format: minute hour day month weekday</p>
                  </motion.div>
                )}
                {scheduleType === 'interval' && (
                  <motion.div key="interval" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>
                    <label className="text-xs text-muted-foreground mb-1 block">Run Interval</label>
                    <Select value={intervalValue} onValueChange={setIntervalValue}>
                      <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-hermes-surface border-hermes-border">
                        <SelectItem value="5">Every 5 minutes</SelectItem>
                        <SelectItem value="15">Every 15 minutes</SelectItem>
                        <SelectItem value="30">Every 30 minutes</SelectItem>
                        <SelectItem value="60">Every hour</SelectItem>
                        <SelectItem value="360">Every 6 hours</SelectItem>
                        <SelectItem value="720">Every 12 hours</SelectItem>
                        <SelectItem value="1440">Every 24 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Attach Skill</label>
                  <Select value={newTaskSkill} onValueChange={setNewTaskSkill}>
                    <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-hermes-surface border-hermes-border">
                      {SKILL_OPTIONS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Deliver Results To</label>
                  <Select value={newTaskPlatform} onValueChange={setNewTaskPlatform}>
                    <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-hermes-surface border-hermes-border">
                      {PLATFORM_OPTIONS.map(p => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Preview */}
              <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-3 h-3 text-hermes-teal" />
                  <span className="text-xs font-medium text-hermes-teal">Preview</span>
                </div>
                <p className="text-xs text-hermes-cornsilk">
                  This task will run: <span className="text-hermes-gold font-medium">{getScheduleDescription()}</span>
                  {newTaskSkill !== 'None' && <span className="text-muted-foreground"> using {newTaskSkill}</span>}
                  {newTaskPlatform !== 'None' && <span className="text-muted-foreground"> → {newTaskPlatform}</span>}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={addTask} disabled={!newTaskName.trim()} className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold disabled:opacity-50">
                Create Task
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {[
          { label: 'Total Tasks', value: tasks.length, icon: Layers, color: 'text-hermes-gold' },
          { label: 'Active', value: activeTasks.length, icon: Activity, color: 'text-hermes-success' },
          { label: 'Next Run', value: nextRunTime || '—', icon: CalendarClock, color: 'text-hermes-teal' },
          { label: 'Success Rate', value: `${successRate}%`, icon: TrendingUp, color: successRate >= 80 ? 'text-hermes-gold' : successRate >= 50 ? 'text-hermes-warning' : 'text-hermes-error' },
        ].map(stat => (
          <div key={stat.label} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-hermes-surface/80 border border-hermes-border/60">
            <div className={`p-1.5 rounded-md bg-hermes-bg ${stat.color}`}>
              <stat.icon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground leading-tight">{stat.label}</p>
              <p className={`text-sm font-bold leading-tight truncate ${stat.color}`}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filter Bar */}
      <div className="space-y-3 mb-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks by name, description, or schedule..."
            className="bg-hermes-surface border-hermes-border text-hermes-cornsilk pl-9 h-9 text-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-cornsilk transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {filterTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-all whitespace-nowrap press-effect ${
                statusFilter === tab.value
                  ? tab.activeColor
                  : 'border-hermes-border text-muted-foreground hover:text-hermes-cornsilk hover:border-hermes-border/80'
              }`}
            >
              <tab.icon className="w-3 h-3" />
              {tab.label}
              <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                statusFilter === tab.value ? 'bg-hermes-bg/40' : 'bg-hermes-bg/60 text-muted-foreground'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredTasks.map(task => (
            <CronTaskCard
              key={task.id}
              task={task}
              expanded={expandedTask === task.id}
              onToggleExpand={() => setExpandedTask(expandedTask === task.id ? null : task.id)}
              onToggleTask={toggleTask}
              onTogglePause={togglePause}
              onDelete={setDeleteTarget}
            />
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {filteredTasks.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-hermes-surface border border-hermes-border flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-hermes-gold/40" />
            </div>
            <h3 className="text-sm font-semibold text-hermes-cornsilk mb-1">
              {tasks.length === 0 ? 'No scheduled tasks yet' : 'No matching tasks'}
            </h3>
            <p className="text-xs text-muted-foreground max-w-[240px] mb-4">
              {tasks.length === 0
                ? 'Create your first scheduled task to automate repetitive work.'
                : 'Try adjusting your search or filter to find what you\'re looking for.'}
            </p>
            {tasks.length === 0 ? (
              <Button size="sm" className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8 press-effect" onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-1" /> Create First Task
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="border-hermes-border text-muted-foreground hover:text-hermes-cornsilk h-8 press-effect"
                onClick={() => { setSearchQuery(''); setStatusFilter('all') }}
              >
                Clear Filters
              </Button>
            )}
          </motion.div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-hermes-surface border-hermes-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-hermes-gold">Delete Task</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete <span className="text-hermes-cornsilk font-medium">&quot;{deleteTarget?.name}&quot;</span>? This action cannot be undone and all execution history will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-hermes-bg border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-hermes-error hover:bg-hermes-error/90 text-white font-semibold"
            >
              Delete Task
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// --- Sub-Components ---

interface CronTaskCardProps {
  task: CronTask
  expanded: boolean
  onToggleExpand: () => void
  onToggleTask: (id: string) => void
  onTogglePause: (id: string) => void
  onDelete: (task: CronTask) => void
}

function CronTaskCard({ task, expanded, onToggleExpand, onToggleTask, onTogglePause, onDelete }: CronTaskCardProps) {
  const isActive = task.enabled && !task.paused
  const isPaused = task.paused
  const isDisabled = !task.enabled && !task.paused
  const hasError = task.lastStatus === 'error'
  const countdown = task.nextRunAt > 0 ? formatCountdown(task.nextRunAt - Date.now()) : null
  const scheduleProgress = getScheduleProgress(task.nextRunAt)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
    >
      <Card className={`bg-hermes-surface border-hermes-border hover-lift hover-glow press-effect cursor-pointer transition-all overflow-hidden ${
        hasError ? 'ring-1 ring-hermes-error/15' : ''
      } ${!task.enabled || task.paused ? 'opacity-70' : ''}`}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {/* Status dot with pulse for active */}
              <div className="relative flex-shrink-0">
                <div className={`w-2 h-2 rounded-full ${
                  hasError ? 'bg-hermes-error' :
                  isActive ? 'bg-hermes-success' :
                  isPaused ? 'bg-hermes-warning' :
                  'bg-muted-foreground'
                }`} />
                {isActive && (
                  <div className="absolute inset-0 w-2 h-2 rounded-full bg-hermes-success animate-ping opacity-30" />
                )}
              </div>
              <CardTitle className="text-sm text-hermes-gold truncate">{task.name}</CardTitle>
              <Badge
                variant="outline"
                className={`text-[11px] flex-shrink-0 ${
                  isPaused
                    ? 'border-hermes-warning/40 text-hermes-warning'
                    : isActive
                    ? 'border-hermes-success/40 text-hermes-success'
                    : 'border-hermes-border text-muted-foreground'
                }`}
              >
                {isPaused ? 'Paused' : isActive ? 'Active' : 'Disabled'}
              </Badge>
              {hasError && (
                <Badge variant="outline" className="text-[11px] border-hermes-error/40 text-hermes-error flex-shrink-0">
                  <AlertTriangle className="w-3 h-3 mr-0.5" /> Error
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onTogglePause(task.id)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-warning"
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isPaused ? 'Resume' : 'Pause'}</TooltipContent>
              </Tooltip>
              <Switch
                checked={task.enabled}
                onCheckedChange={() => onToggleTask(task.id)}
                className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
              />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(task)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-error"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-xs text-muted-foreground mb-2.5 line-clamp-1">{task.description}</p>

          {/* Schedule + Next Run with visual progress */}
          <div className="flex items-center gap-3 text-xs flex-wrap mb-2.5">
            <span className="flex items-center gap-1 text-hermes-teal font-mono">
              <Timer className="w-3 h-3" />
              {task.schedule}
            </span>
            {countdown && isActive ? (
              <span className="flex items-center gap-1 text-hermes-gold font-semibold text-sm">
                <CalendarClock className="w-3 h-3" />
                Runs in {countdown}
              </span>
            ) : (
              <span className="flex items-center gap-1 text-muted-foreground">
                <CalendarClock className="w-3 h-3" />
                {task.nextRun}
              </span>
            )}
            {task.lastRun && (
              <span className="flex items-center gap-1 text-muted-foreground">
                <CheckCircle className="w-3 h-3" />
                Last: {task.lastRun}
              </span>
            )}
          </div>

          {/* Visual schedule preview bar */}
          {isActive && task.nextRunAt > 0 && (
            <div className="mb-2.5">
              <div className="w-full h-1.5 rounded-full bg-hermes-bg overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${
                    scheduleProgress > 80 ? 'bg-hermes-gold' : scheduleProgress > 50 ? 'bg-hermes-teal' : 'bg-hermes-success/60'
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${scheduleProgress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <div className="flex justify-between mt-0.5">
                <span className="text-[9px] text-muted-foreground">Last run</span>
                <span className="text-[9px] text-hermes-gold/70 font-medium">{Math.round(scheduleProgress)}%</span>
                <span className="text-[9px] text-muted-foreground">Next execution</span>
              </div>
            </div>
          )}

          {/* Skill + Platform badges */}
          {(task.skill || task.platform) && (
            <div className="flex items-center gap-1.5 mb-2">
              {task.skill && (
                <Badge variant="outline" className="text-[11px] border-hermes-border text-hermes-teal">
                  <Zap className="w-3 h-3 mr-0.5" /> {task.skill}
                </Badge>
              )}
              {task.platform && (
                <Badge variant="outline" className="text-[11px] border-hermes-border text-muted-foreground">
                  {task.platform}
                </Badge>
              )}
            </div>
          )}

          {/* Execution History Toggle */}
          {task.history.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleExpand}
              className="h-7 text-[11px] text-muted-foreground hover:text-hermes-gold p-0 cursor-pointer transition-colors duration-200"
            >
              <History className="w-3 h-3 mr-1" />
              Execution History ({task.history.length})
              {expanded ? <ChevronUp className="w-3.5 h-3.5 ml-1" /> : <ChevronDown className="w-3.5 h-3.5 ml-1" />}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Execution History Timeline */}
      <AnimatePresence>
        {expanded && task.history.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-6 mt-1 mb-2 space-y-0">
              {task.history.slice(0, 5).map((record, index) => (
                <div key={record.id} className="relative flex items-start gap-3 py-2">
                  {/* Timeline line + dot */}
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className={`w-2.5 h-2.5 rounded-full border-2 flex-shrink-0 mt-0.5 ${
                      record.status === 'success'
                        ? 'border-hermes-success bg-hermes-success/30'
                        : 'border-hermes-error bg-hermes-error/30'
                    }`} />
                    {index < task.history.slice(0, 5).length - 1 && (
                      <div className="w-px flex-1 bg-hermes-border/60 min-h-[16px]" />
                    )}
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0 pb-1">
                    <div className="flex items-center gap-2 text-[11px] mb-0.5">
                      <span className="text-muted-foreground">{record.timestamp}</span>
                      <Badge
                        variant="outline"
                        className={`text-[9px] px-1 py-0 h-4 ${
                          record.status === 'success'
                            ? 'border-hermes-success/30 text-hermes-success'
                            : 'border-hermes-error/30 text-hermes-error'
                        }`}
                      >
                        {record.status === 'success' ? (
                          <><CheckCircle className="w-2.5 h-2.5 mr-0.5" /> OK</>
                        ) : (
                          <><AlertCircle className="w-2.5 h-2.5 mr-0.5" /> FAIL</>
                        )}
                      </Badge>
                      <span className="text-hermes-teal font-mono">{record.duration}</span>
                    </div>
                    <p className="text-[11px] text-hermes-cornsilk/70 truncate leading-relaxed">{record.output}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

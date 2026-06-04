'use client'

import { useState } from 'react'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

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
  lastRun?: string
  description: string
  skill?: string
  platform?: string
  lastStatus?: 'success' | 'error' | null
  history: ExecutionRecord[]
}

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
}

const MOCK_TASKS: CronTask[] = [
  {
    id: '1', name: 'Daily News Summary', schedule: '0 9 * * *', enabled: true, paused: false,
    nextRun: 'in 2 hours', lastRun: '2 hours ago', description: 'Generate a daily summary of tech news',
    skill: 'Web Researcher', platform: 'Email', lastStatus: 'success', history: MOCK_HISTORY['1'],
  },
  {
    id: '2', name: 'Code Backup', schedule: '0 */6 * * *', enabled: true, paused: false,
    nextRun: 'in 5 minutes', lastRun: '4 hours ago', description: 'Backup project code to remote storage',
    skill: 'Git Assistant', platform: 'Slack', lastStatus: 'success', history: MOCK_HISTORY['2'],
  },
  {
    id: '3', name: 'Health Check', schedule: '*/15 * * * *', enabled: true, paused: true,
    nextRun: 'Paused', description: 'Check API endpoints and service health',
    skill: 'API Tester', platform: 'Discord', lastStatus: 'success', history: MOCK_HISTORY['3'],
  },
  {
    id: '4', name: 'Weekly Report', schedule: '0 17 * * 5', enabled: true, paused: false,
    nextRun: 'in 3 days', lastRun: '5 days ago', description: 'Generate weekly progress report',
    skill: 'Data Analyst', platform: 'Email', lastStatus: 'success', history: MOCK_HISTORY['4'],
  },
  {
    id: '5', name: 'Memory Cleanup', schedule: '0 3 * * 0', enabled: false, paused: false,
    nextRun: 'Disabled', lastRun: 'Last Sunday 3:00 AM', description: 'Clean up old memory entries and caches',
    lastStatus: null, history: MOCK_HISTORY['5'],
  },
]

const SKILL_OPTIONS = ['None', 'Web Researcher', 'Code Generator', 'Data Analyst', 'API Tester', 'Git Assistant', 'Email Composer', 'Security Scanner']
const PLATFORM_OPTIONS = ['None', 'Slack', 'Discord', 'Email', 'Telegram', 'In-App']

type ScheduleType = 'natural' | 'cron' | 'interval'

export function CronPanel() {
  const [tasks, setTasks] = useState<CronTask[]>(MOCK_TASKS)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [expandedTask, setExpandedTask] = useState<string | null>(null)

  // New task form state
  const [newTaskName, setNewTaskName] = useState('')
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [scheduleType, setScheduleType] = useState<ScheduleType>('natural')
  const [naturalInput, setNaturalInput] = useState('')
  const [cronInput, setCronInput] = useState('0 * * * *')
  const [intervalValue, setIntervalValue] = useState('60')
  const [newTaskSkill, setNewTaskSkill] = useState('None')
  const [newTaskPlatform, setNewTaskPlatform] = useState('None')

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => t.id === id ? { ...t, enabled: !t.enabled, paused: !t.enabled ? false : t.paused } : t)
    )
  }

  const togglePause = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => t.id === id ? { ...t, paused: !t.paused, enabled: !t.paused ? false : true } : t)
    )
  }

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const getScheduleDescription = () => {
    switch (scheduleType) {
      case 'natural':
        return naturalInput || 'Not specified'
      case 'cron':
        return `Cron: ${cronInput || '0 * * * *'}`
      case 'interval':
        const map: Record<string, string> = { '5': 'every 5 minutes', '15': 'every 15 minutes', '30': 'every 30 minutes', '60': 'every hour', '360': 'every 6 hours', '720': 'every 12 hours', '1440': 'every 24 hours' }
        return map[intervalValue] || `every ${intervalValue} minutes`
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
      description: newTaskDesc.trim() || 'Custom scheduled task',
      skill: newTaskSkill === 'None' ? undefined : newTaskSkill,
      platform: newTaskPlatform === 'None' ? undefined : newTaskPlatform,
      lastStatus: null,
      history: [],
    }
    setTasks((prev) => [newTask, ...prev])
    setNewTaskName('')
    setNewTaskDesc('')
    setNaturalInput('')
    setCronInput('0 * * * *')
    setIntervalValue('60')
    setNewTaskSkill('None')
    setNewTaskPlatform('None')
    setDialogOpen(false)
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Cron Tasks</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <Button size="sm" className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8" onClick={() => setDialogOpen(true)}>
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
                  onChange={(e) => setNewTaskName(e.target.value)}
                  placeholder="My scheduled task"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                <Textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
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
                  ].map((opt) => (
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
                      onChange={(e) => setNaturalInput(e.target.value)}
                      placeholder="e.g., every day at 9am"
                      className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                    />
                  </motion.div>
                )}
                {scheduleType === 'cron' && (
                  <motion.div key="cron" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>
                    <label className="text-xs text-muted-foreground mb-1 block">Cron Expression (6 fields)</label>
                    <Input
                      value={cronInput}
                      onChange={(e) => setCronInput(e.target.value)}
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
                      {SKILL_OPTIONS.map((s) => (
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
                      {PLATFORM_OPTIONS.map((p) => (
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
              <Button onClick={addTask} className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold">
                Create Task
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
        {tasks.map((task) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className={`bg-hermes-surface border-hermes-border ${!task.enabled || task.paused ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      task.lastStatus === 'success' ? 'bg-hermes-success' :
                      task.lastStatus === 'error' ? 'bg-hermes-error' :
                      'bg-muted-foreground'
                    }`} />
                    <CardTitle className="text-sm text-hermes-gold">{task.name}</CardTitle>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        task.paused
                          ? 'border-hermes-warning/40 text-hermes-warning'
                          : task.enabled
                          ? 'border-hermes-success/40 text-hermes-success'
                          : 'border-hermes-border text-muted-foreground'
                      }`}
                    >
                      {task.paused ? 'Paused' : task.enabled ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePause(task.id)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-warning"
                      title={task.paused ? 'Resume' : 'Pause'}
                    >
                      {task.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    </Button>
                    <Switch
                      checked={task.enabled}
                      onCheckedChange={() => toggleTask(task.id)}
                      className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTask(task.id)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-muted-foreground mb-2">{task.description}</p>
                <div className="flex items-center gap-4 text-xs flex-wrap">
                  <span className="flex items-center gap-1 text-hermes-teal font-mono">
                    <Timer className="w-3 h-3" />
                    {task.schedule}
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <CalendarClock className="w-3 h-3" />
                    Next: {task.nextRun}
                  </span>
                  {task.lastRun && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <CheckCircle className="w-3 h-3" />
                      Last: {task.lastRun}
                    </span>
                  )}
                </div>
                {(task.skill || task.platform) && (
                  <div className="flex items-center gap-1.5 mt-2">
                    {task.skill && (
                      <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                        <Zap className="w-3 h-3 mr-0.5" /> {task.skill}
                      </Badge>
                    )}
                    {task.platform && (
                      <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">
                        {task.platform}
                      </Badge>
                    )}
                  </div>
                )}
                {task.history.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedTask(expandedTask === task.id ? null : task.id)}
                    className="h-6 mt-2 text-[10px] text-muted-foreground hover:text-hermes-gold p-0"
                  >
                    <History className="w-3 h-3 mr-1" />
                    Execution History
                    {expandedTask === task.id ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Execution History */}
            <AnimatePresence>
              {expandedTask === task.id && task.history.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="ml-4 mt-1 space-y-1.5 border-l-2 border-hermes-border pl-3">
                    {task.history.slice(0, 5).map((record) => (
                      <div key={record.id} className="flex items-start gap-2 py-1.5 px-2 rounded-md bg-hermes-bg/50">
                        {record.status === 'success' ? (
                          <CheckCircle className="w-3.5 h-3.5 text-hermes-success flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 text-hermes-error flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                            <span>{record.timestamp}</span>
                            <span className="text-hermes-teal">{record.duration}</span>
                          </div>
                          <p className="text-[10px] text-hermes-cornsilk/80 truncate mt-0.5">{record.output}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}

        {tasks.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-8">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
            No scheduled tasks yet
          </div>
        )}
      </div>
    </div>
  )
}

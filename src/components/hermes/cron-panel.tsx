'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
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
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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

interface CronTask {
  id: string
  name: string
  schedule: string
  enabled: boolean
  nextRun: string
  lastRun?: string
  description: string
}

const MOCK_TASKS: CronTask[] = [
  {
    id: '1',
    name: 'Daily News Summary',
    schedule: '0 9 * * *',
    enabled: true,
    nextRun: 'Tomorrow 9:00 AM',
    lastRun: 'Today 9:00 AM',
    description: 'Generate a daily summary of tech news',
  },
  {
    id: '2',
    name: 'Code Backup',
    schedule: '0 */6 * * *',
    enabled: true,
    nextRun: 'In 2 hours',
    lastRun: '4 hours ago',
    description: 'Backup project code to remote storage',
  },
  {
    id: '3',
    name: 'Health Check',
    schedule: '*/15 * * * *',
    enabled: false,
    nextRun: 'Paused',
    description: 'Check API endpoints and service health',
  },
  {
    id: '4',
    name: 'Weekly Report',
    schedule: '0 17 * * 5',
    enabled: true,
    nextRun: 'Friday 5:00 PM',
    description: 'Generate weekly progress report',
  },
  {
    id: '5',
    name: 'Memory Cleanup',
    schedule: '0 3 * * 0',
    enabled: false,
    nextRun: 'Disabled',
    lastRun: 'Last Sunday 3:00 AM',
    description: 'Clean up old memory entries and caches',
  },
]

export function CronPanel() {
  const [tasks, setTasks] = useState<CronTask[]>(MOCK_TASKS)
  const [newTaskName, setNewTaskName] = useState('')
  const [newTaskSchedule, setNewTaskSchedule] = useState('')
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => t.id === id ? { ...t, enabled: !t.enabled } : t)
    )
  }

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const addTask = () => {
    if (!newTaskName.trim()) return
    const newTask: CronTask = {
      id: `task-${Date.now()}`,
      name: newTaskName.trim(),
      schedule: newTaskSchedule || '0 * * * *',
      enabled: true,
      nextRun: 'Calculating...',
      description: newTaskDesc.trim() || 'Custom scheduled task',
    }
    setTasks((prev) => [newTask, ...prev])
    setNewTaskName('')
    setNewTaskSchedule('')
    setNewTaskDesc('')
    setDialogOpen(false)
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Cron Tasks</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8">
              <Plus className="w-4 h-4 mr-1" /> New Task
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-hermes-surface border-hermes-border">
            <DialogHeader>
              <DialogTitle className="text-hermes-gold">Create Scheduled Task</DialogTitle>
              <DialogDescription className="text-muted-foreground">Set up a new automated task</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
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
                <label className="text-xs text-muted-foreground mb-1 block">Cron Expression</label>
                <Input
                  value={newTaskSchedule}
                  onChange={(e) => setNewTaskSchedule(e.target.value)}
                  placeholder="0 * * * *"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                <Input
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="What should this task do?"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                />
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
            <Card className={`bg-hermes-surface border-hermes-border ${!task.enabled ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-sm text-hermes-gold">{task.name}</CardTitle>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        task.enabled
                          ? 'border-hermes-success/40 text-hermes-success'
                          : 'border-hermes-border text-muted-foreground'
                      }`}
                    >
                      {task.enabled ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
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
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-muted-foreground mb-2">{task.description}</p>
                <div className="flex items-center gap-4 text-xs">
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
              </CardContent>
            </Card>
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

'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users,
  Plus,
  Bot,
  Activity,
  CheckCircle,
  AlertCircle,
  Loader2,
  Zap,
  Send,
  Wrench,
  X,
  ChevronRight,
  Cpu,
  HardDrive,
  Clock,
  TriangleAlert,
  Flag,
  Timer,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

interface RecentTask {
  id: string
  description: string
  status: 'completed' | 'running' | 'failed'
  timestamp: string
}

interface Agent {
  id: string
  name: string
  model: string
  status: 'active' | 'idle' | 'error'
  tools: string[]
  description: string
  recentTasks: RecentTask[]
  memoryUsage: number
  uptime: string
}

const ALL_TOOLS = ['Web Search', 'Browser', 'File Edit', 'Terminal', 'Code Interpreter', 'Image Generation', 'Email', 'Database']

const MOCK_AGENTS: Agent[] = [
  {
    id: '1', name: 'Research Agent', model: 'hermes-3-llama-3.1-70b', status: 'active',
    tools: ['Web Search', 'Browser', 'File Edit'],
    description: 'Performs deep research on any topic with web search and analysis',
    recentTasks: [
      { id: 't1', description: 'Research quantum computing trends 2025', status: 'running', timestamp: '2 min ago' },
      { id: 't2', description: 'Analyze competitor pricing strategies', status: 'completed', timestamp: '1 hour ago' },
      { id: 't3', description: 'Summarize recent AI safety papers', status: 'completed', timestamp: '3 hours ago' },
      { id: 't4', description: 'Find market data for EV industry', status: 'completed', timestamp: '5 hours ago' },
      { id: 't5', description: 'Verify sources for climate report', status: 'failed', timestamp: 'Yesterday' },
    ],
    memoryUsage: 67, uptime: '4h 23m',
  },
  {
    id: '2', name: 'Code Assistant', model: 'gpt-4o', status: 'idle',
    tools: ['Terminal', 'File Edit', 'Code Interpreter'],
    description: 'Writes, reviews, and debugs code across multiple languages',
    recentTasks: [
      { id: 't6', description: 'Refactor authentication module', status: 'completed', timestamp: '30 min ago' },
      { id: 't7', description: 'Write unit tests for API layer', status: 'completed', timestamp: '2 hours ago' },
      { id: 't8', description: 'Debug memory leak in worker', status: 'failed', timestamp: '4 hours ago' },
      { id: 't9', description: 'Create React component library', status: 'completed', timestamp: 'Yesterday' },
      { id: 't10', description: 'Optimize database queries', status: 'completed', timestamp: 'Yesterday' },
    ],
    memoryUsage: 23, uptime: '12h 05m',
  },
  {
    id: '3', name: 'Task Orchestrator', model: 'claude-3.5-sonnet', status: 'idle',
    tools: ['Terminal', 'File Edit', 'Web Search'],
    description: 'Breaks down complex tasks and coordinates between agents',
    recentTasks: [
      { id: 't11', description: 'Orchestrate multi-agent research pipeline', status: 'completed', timestamp: '1 hour ago' },
      { id: 't12', description: 'Schedule daily reporting workflow', status: 'completed', timestamp: '6 hours ago' },
    ],
    memoryUsage: 12, uptime: '2d 14h',
  },
  {
    id: '4', name: 'Documentation Bot', model: 'hermes-3-llama-3.1-8b', status: 'error',
    tools: ['File Edit', 'Web Search'],
    description: 'Generates and maintains project documentation',
    recentTasks: [
      { id: 't13', description: 'Generate API documentation', status: 'failed', timestamp: '10 min ago' },
      { id: 't14', description: 'Update README with new features', status: 'failed', timestamp: '1 hour ago' },
      { id: 't15', description: 'Create migration guide v2→v3', status: 'completed', timestamp: '3 hours ago' },
    ],
    memoryUsage: 5, uptime: '0h 12m',
  },
]

const STATUS_STYLES = {
  active: { color: 'text-hermes-success', bg: 'bg-hermes-success/10', border: 'border-hermes-success/30', icon: Activity, dotClass: 'bg-hermes-success animate-pulse-dot' },
  idle: { color: 'text-muted-foreground', bg: 'bg-muted/10', border: 'border-hermes-border', icon: CheckCircle, dotClass: 'bg-muted-foreground' },
  error: { color: 'text-hermes-error', bg: 'bg-hermes-error/10', border: 'border-hermes-error/30', icon: AlertCircle, dotClass: 'bg-hermes-error animate-pulse-dot' },
}

const TASK_STATUS_STYLES = {
  completed: { icon: CheckCircle, color: 'text-hermes-success' },
  running: { icon: Loader2, color: 'text-hermes-gold' },
  failed: { icon: AlertCircle, color: 'text-hermes-error' },
}

export function AgentsPanel() {
  const [agents, setAgents] = useState<Agent[]>(MOCK_AGENTS)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newAgentName, setNewAgentName] = useState('')
  const [newAgentDesc, setNewAgentDesc] = useState('')
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [delegateOpen, setDelegateOpen] = useState(false)
  const [delegateAgent, setDelegateAgent] = useState<Agent | null>(null)
  const [delegateTask, setDelegateTask] = useState('')
  const [delegatePriority, setDelegatePriority] = useState('medium')
  const [delegateDuration, setDelegateDuration] = useState('')
  const [delegateTools, setDelegateTools] = useState<string[]>([])

  const addAgent = () => {
    if (!newAgentName.trim()) return
    const newAgent: Agent = {
      id: `agent-${Date.now()}`,
      name: newAgentName.trim(),
      model: 'hermes-3-llama-3.1-70b',
      status: 'idle',
      tools: ['Terminal', 'File Edit'],
      description: newAgentDesc.trim() || 'Custom agent',
      recentTasks: [],
      memoryUsage: 0,
      uptime: '0h 0m',
    }
    setAgents((prev) => [...prev, newAgent])
    setNewAgentName('')
    setNewAgentDesc('')
    setDialogOpen(false)
  }

  const openDetail = (agent: Agent) => {
    setSelectedAgent(agent)
    setDetailOpen(true)
  }

  const openDelegate = (agent: Agent) => {
    setDelegateAgent(agent)
    setDelegateTools([...agent.tools])
    setDelegateTask('')
    setDelegatePriority('medium')
    setDelegateDuration('')
    setDelegateOpen(true)
  }

  const handleDelegate = () => {
    if (!delegateTask.trim() || !delegateAgent) return
    setAgents((prev) =>
      prev.map((a) =>
        a.id === delegateAgent.id
          ? {
              ...a,
              status: 'active' as const,
              recentTasks: [
                { id: `task-${Date.now()}`, description: delegateTask.trim(), status: 'running' as const, timestamp: 'Just now' },
                ...a.recentTasks.slice(0, 4),
              ],
            }
          : a
      )
    )
    setDelegateOpen(false)
    toast.success('Task Delegated', { description: `Task assigned to ${delegateAgent.name} successfully.` })
  }

  const toggleTool = (tool: string) => {
    setDelegateTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    )
  }

  const terminateAgent = (id: string) => {
    setAgents((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: 'idle' as const } : a)
    )
    setDetailOpen(false)
    toast.success('Agent Terminated', { description: 'The agent has been stopped and returned to idle state.' })
  }

  const activeCount = agents.filter((a) => a.status === 'active').length

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Agents</h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-hermes-border text-muted-foreground">
            <Activity className="w-3 h-3 mr-1 text-hermes-success" />
            {activeCount} active
          </Badge>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Button size="sm" className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8" onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-1" /> New Agent
            </Button>
            <DialogContent className="bg-hermes-surface border-hermes-border">
              <DialogHeader>
                <DialogTitle className="text-hermes-gold">Create Agent</DialogTitle>
                <DialogDescription className="text-muted-foreground">Configure a new AI agent</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Agent Name</label>
                  <Input
                    value={newAgentName}
                    onChange={(e) => setNewAgentName(e.target.value)}
                    placeholder="My Agent"
                    className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                  <Input
                    value={newAgentDesc}
                    onChange={(e) => setNewAgentDesc(e.target.value)}
                    placeholder="What does this agent do?"
                    className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={addAgent} className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold">
                  Create Agent
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Command Center Overview */}
      <Card className="bg-hermes-surface border-hermes-bronze/30 mb-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-hermes-amber flex items-center gap-2">
            <Zap className="w-4 h-4" /> Command Center
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-lg font-bold text-hermes-gold">{agents.length}</div>
              <div className="text-[10px] text-muted-foreground">Total Agents</div>
            </div>
            <div>
              <div className="text-lg font-bold text-hermes-success">{activeCount}</div>
              <div className="text-[10px] text-muted-foreground">Active</div>
            </div>
            <div>
              <div className="text-lg font-bold text-muted-foreground">{agents.filter((a) => a.status === 'idle').length}</div>
              <div className="text-[10px] text-muted-foreground">Idle</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
        {agents.map((agent) => {
          const statusStyle = STATUS_STYLES[agent.status]
          const StatusIcon = statusStyle.icon

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card
                className="bg-hermes-surface border-hermes-border hover:border-hermes-bronze/30 transition-colors cursor-pointer"
                onClick={() => openDetail(agent)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <div className={`w-9 h-9 rounded-lg ${statusStyle.bg} border ${statusStyle.border} flex items-center justify-center`}>
                          <Bot className={`w-5 h-5 ${statusStyle.color}`} />
                        </div>
                        {/* Live status dot */}
                        <div className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-hermes-surface ${statusStyle.dotClass}`} />
                      </div>
                      <div>
                        <CardTitle className="text-sm text-hermes-gold">{agent.name}</CardTitle>
                        <CardDescription className="text-[10px]">{agent.model}</CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-[10px] ${statusStyle.border} ${statusStyle.color}`}>
                      <StatusIcon className={`w-3 h-3 mr-1 ${agent.status === 'active' ? 'animate-spin-slow' : ''}`} />
                      {agent.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground mb-2">{agent.description}</p>
                  <div className="flex items-center gap-1.5 flex-wrap mb-3">
                    {agent.tools.map((tool) => (
                      <Badge key={tool} variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                        <Wrench className="w-3 h-3 mr-0.5" />
                        {tool}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs border-hermes-border text-muted-foreground hover:text-hermes-gold"
                      onClick={(e) => { e.stopPropagation(); openDelegate(agent) }}
                    >
                      <Send className="w-3 h-3 mr-1" /> Delegate Task
                    </Button>
                    {agent.status === 'active' && (
                      <div className="flex items-center gap-1 text-[10px] text-hermes-success">
                        <div className="w-1.5 h-1.5 rounded-full bg-hermes-success animate-pulse-dot" />
                        Processing
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Agent Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg max-h-[85vh] overflow-y-auto custom-scrollbar">
          <AnimatePresence>
            {selectedAgent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <DialogHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl ${STATUS_STYLES[selectedAgent.status].bg} border ${STATUS_STYLES[selectedAgent.status].border} flex items-center justify-center`}>
                        <Bot className={`w-6 h-6 ${STATUS_STYLES[selectedAgent.status].color}`} />
                      </div>
                      <div>
                        <DialogTitle className="text-lg text-hermes-gold">{selectedAgent.name}</DialogTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">{selectedAgent.model}</Badge>
                          <Badge variant="outline" className={`text-[10px] ${STATUS_STYLES[selectedAgent.status].border} ${STATUS_STYLES[selectedAgent.status].color}`}>
                            {selectedAgent.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </DialogHeader>

                <div className="mt-4 space-y-5">
                  <p className="text-sm text-hermes-cornsilk">{selectedAgent.description}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-2.5 rounded-lg bg-hermes-bg border border-hermes-border text-center">
                      <Cpu className="w-4 h-4 text-hermes-teal mx-auto mb-1" />
                      <div className="text-xs text-hermes-cornsilk font-medium">{selectedAgent.memoryUsage}%</div>
                      <div className="text-[9px] text-muted-foreground">Memory</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-hermes-bg border border-hermes-border text-center">
                      <HardDrive className="w-4 h-4 text-hermes-amber mx-auto mb-1" />
                      <div className="text-xs text-hermes-cornsilk font-medium">{selectedAgent.tools.length}</div>
                      <div className="text-[9px] text-muted-foreground">Tools</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-hermes-bg border border-hermes-border text-center">
                      <Clock className="w-4 h-4 text-hermes-success mx-auto mb-1" />
                      <div className="text-xs text-hermes-cornsilk font-medium">{selectedAgent.uptime}</div>
                      <div className="text-[9px] text-muted-foreground">Uptime</div>
                    </div>
                  </div>

                  {/* Tools */}
                  <div>
                    <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">Available Tools</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAgent.tools.map((tool) => (
                        <Badge key={tool} variant="outline" className="text-[10px] border-hermes-success/30 text-hermes-success">
                          <CheckCircle className="w-3 h-3 mr-0.5" /> {tool}
                        </Badge>
                      ))}
                      {ALL_TOOLS.filter((t) => !selectedAgent.tools.includes(t)).map((tool) => (
                        <Badge key={tool} variant="outline" className="text-[10px] border-hermes-border text-muted-foreground opacity-50">
                          <X className="w-3 h-3 mr-0.5" /> {tool}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Recent Tasks */}
                  <div>
                    <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">Recent Tasks</h4>
                    <div className="space-y-1.5">
                      {selectedAgent.recentTasks.length > 0 ? selectedAgent.recentTasks.map((task) => {
                        const taskStyle = TASK_STATUS_STYLES[task.status]
                        const TaskIcon = taskStyle.icon
                        return (
                          <div key={task.id} className="flex items-start gap-2 p-2 rounded-md bg-hermes-bg/50">
                            <TaskIcon className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${taskStyle.color} ${task.status === 'running' ? 'animate-spin' : ''}`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-hermes-cornsilk truncate">{task.description}</p>
                              <span className="text-[10px] text-muted-foreground">{task.timestamp}</span>
                            </div>
                          </div>
                        )
                      }) : (
                        <p className="text-xs text-muted-foreground">No recent tasks</p>
                      )}
                    </div>
                  </div>

                  {/* Configuration */}
                  <div>
                    <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">Configuration</h4>
                    <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Model</span>
                        <span className="text-hermes-cornsilk font-mono">{selectedAgent.model}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Memory Limit</span>
                        <span className="text-hermes-cornsilk">512 MB</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Max Concurrent Tasks</span>
                        <span className="text-hermes-cornsilk">3</span>
                      </div>
                    </div>
                  </div>

                  {/* Terminate Button */}
                  {selectedAgent.status === 'active' && (
                    <div className="pt-2 border-t border-hermes-border">
                      <Button
                        variant="destructive"
                        size="sm"
                        className="w-full bg-hermes-error/20 text-hermes-error hover:bg-hermes-error/30 border border-hermes-error/30"
                        onClick={() => terminateAgent(selectedAgent.id)}
                      >
                        <TriangleAlert className="w-4 h-4 mr-1" /> Terminate Agent
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      {/* Delegate Task Dialog */}
      <Dialog open={delegateOpen} onOpenChange={setDelegateOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-hermes-gold flex items-center gap-2">
              <Send className="w-4 h-4" /> Delegate Task
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Assign a task to {delegateAgent?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-2 rounded-lg bg-hermes-bg border border-hermes-border">
              <div className={`w-7 h-7 rounded-md ${delegateAgent ? STATUS_STYLES[delegateAgent.status].bg : ''} flex items-center justify-center`}>
                <Bot className={`w-4 h-4 ${delegateAgent ? STATUS_STYLES[delegateAgent.status].color : ''}`} />
              </div>
              <div>
                <p className="text-xs font-medium text-hermes-gold">{delegateAgent?.name}</p>
                <p className="text-[10px] text-muted-foreground">{delegateAgent?.model}</p>
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Task Description</label>
              <Textarea
                value={delegateTask}
                onChange={(e) => setDelegateTask(e.target.value)}
                placeholder="Describe the task you want to delegate..."
                className="bg-hermes-bg border-hermes-border text-hermes-cornsilk resize-none"
                rows={3}
              />
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-2 block">Tool Restrictions</label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_TOOLS.map((tool) => (
                  <label key={tool} className="flex items-center gap-2 text-xs text-hermes-cornsilk cursor-pointer">
                    <Checkbox
                      checked={delegateTools.includes(tool)}
                      onCheckedChange={() => toggleTool(tool)}
                      className="border-hermes-border data-[state=checked]:bg-hermes-gold data-[state=checked]:border-hermes-gold"
                    />
                    {tool}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Priority</label>
                <Select value={delegatePriority} onValueChange={setDelegatePriority}>
                  <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-hermes-surface border-hermes-border">
                    <SelectItem value="low">
                      <span className="flex items-center gap-1"><Flag className="w-3 h-3 text-hermes-success" /> Low</span>
                    </SelectItem>
                    <SelectItem value="medium">
                      <span className="flex items-center gap-1"><Flag className="w-3 h-3 text-hermes-warning" /> Medium</span>
                    </SelectItem>
                    <SelectItem value="high">
                      <span className="flex items-center gap-1"><Flag className="w-3 h-3 text-hermes-error" /> High</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Est. Duration</label>
                <Input
                  value={delegateDuration}
                  onChange={(e) => setDelegateDuration(e.target.value)}
                  placeholder="e.g., 30min"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleDelegate} className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold">
              <Send className="w-4 h-4 mr-1" /> Delegate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

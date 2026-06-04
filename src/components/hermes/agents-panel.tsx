'use client'

import { useState, useMemo, useCallback } from 'react'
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
  Search,
  RotateCcw,
  StopCircle,
  BarChart3,
  MemoryStick,
  History,
  Settings2,
  Shield,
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
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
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
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RecentTask {
  id: string
  description: string
  status: 'completed' | 'running' | 'failed'
  timestamp: string
  duration?: string
  output?: string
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
  cpuUsage: number
  uptime: string
  totalTasksCompleted: number
  errorCount: number
  createdAt: string
}

type StatusFilter = 'all' | 'active' | 'idle' | 'error'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ALL_TOOLS = ['Web Search', 'Browser', 'File Edit', 'Terminal', 'Code Interpreter', 'Image Generation', 'Email', 'Database']

const MOCK_AGENTS: Agent[] = [
  {
    id: '1',
    name: 'Research Agent',
    model: 'hermes-3-llama-3.1-70b',
    status: 'active',
    tools: ['Web Search', 'Browser', 'File Edit'],
    description: 'Performs deep research on any topic with web search and analysis',
    recentTasks: [
      { id: 't1', description: 'Research quantum computing trends 2025', status: 'running', timestamp: '2 min ago', duration: '2m 14s' },
      { id: 't2', description: 'Analyze competitor pricing strategies', status: 'completed', timestamp: '1 hour ago', duration: '18m 32s', output: 'Generated 12-page competitive analysis with market positioning data' },
      { id: 't3', description: 'Summarize recent AI safety papers', status: 'completed', timestamp: '3 hours ago', duration: '9m 47s', output: 'Summarized 8 papers with key findings and recommendations' },
      { id: 't4', description: 'Find market data for EV industry', status: 'completed', timestamp: '5 hours ago', duration: '14m 03s', output: 'Compiled dataset with 45 data points across 6 markets' },
      { id: 't5', description: 'Verify sources for climate report', status: 'failed', timestamp: 'Yesterday', duration: '3m 21s', output: 'Error: API rate limit exceeded for source verification service' },
      { id: 't6', description: 'Draft executive summary on blockchain trends', status: 'completed', timestamp: 'Yesterday', duration: '11m 55s', output: '3-page summary covering DeFi, NFTs, and enterprise adoption' },
    ],
    memoryUsage: 67,
    cpuUsage: 82,
    uptime: '4h 23m',
    totalTasksCompleted: 47,
    errorCount: 2,
    createdAt: '2 weeks ago',
  },
  {
    id: '2',
    name: 'Code Assistant',
    model: 'gpt-4o',
    status: 'idle',
    tools: ['Terminal', 'File Edit', 'Code Interpreter'],
    description: 'Writes, reviews, and debugs code across multiple languages',
    recentTasks: [
      { id: 't7', description: 'Refactor authentication module', status: 'completed', timestamp: '30 min ago', duration: '22m 11s', output: 'Refactored auth module with JWT rotation and session management' },
      { id: 't8', description: 'Write unit tests for API layer', status: 'completed', timestamp: '2 hours ago', duration: '34m 28s', output: '42 tests written, 100% pass rate, 94% coverage' },
      { id: 't9', description: 'Debug memory leak in worker', status: 'failed', timestamp: '4 hours ago', duration: '8m 05s', output: 'Error: Unable to reproduce memory leak in test environment' },
      { id: 't10', description: 'Create React component library', status: 'completed', timestamp: 'Yesterday', duration: '1h 12m', output: 'Created 16 components with Storybook documentation' },
      { id: 't11', description: 'Optimize database queries', status: 'completed', timestamp: 'Yesterday', duration: '27m 44s', output: 'Reduced avg query time from 340ms to 45ms' },
    ],
    memoryUsage: 23,
    cpuUsage: 5,
    uptime: '12h 05m',
    totalTasksCompleted: 89,
    errorCount: 4,
    createdAt: '1 month ago',
  },
  {
    id: '3',
    name: 'Task Orchestrator',
    model: 'claude-3.5-sonnet',
    status: 'idle',
    tools: ['Terminal', 'File Edit', 'Web Search'],
    description: 'Breaks down complex tasks and coordinates between agents',
    recentTasks: [
      { id: 't12', description: 'Orchestrate multi-agent research pipeline', status: 'completed', timestamp: '1 hour ago', duration: '45m 18s', output: 'Coordinated 3 agents, generated comprehensive report' },
      { id: 't13', description: 'Schedule daily reporting workflow', status: 'completed', timestamp: '6 hours ago', duration: '12m 30s', output: 'Set up cron-based workflow with 4 reporting stages' },
    ],
    memoryUsage: 12,
    cpuUsage: 2,
    uptime: '2d 14h',
    totalTasksCompleted: 156,
    errorCount: 1,
    createdAt: '3 weeks ago',
  },
  {
    id: '4',
    name: 'Documentation Bot',
    model: 'hermes-3-llama-3.1-8b',
    status: 'error',
    tools: ['File Edit', 'Web Search'],
    description: 'Generates and maintains project documentation',
    recentTasks: [
      { id: 't14', description: 'Generate API documentation', status: 'failed', timestamp: '10 min ago', duration: '1m 03s', output: 'Error: File system permission denied for /docs/output' },
      { id: 't15', description: 'Update README with new features', status: 'failed', timestamp: '1 hour ago', duration: '2m 17s', output: 'Error: Unable to parse existing README format' },
      { id: 't16', description: 'Create migration guide v2→v3', status: 'completed', timestamp: '3 hours ago', duration: '19m 42s', output: 'Generated 8-page migration guide with code examples' },
    ],
    memoryUsage: 5,
    cpuUsage: 0,
    uptime: '0h 12m',
    totalTasksCompleted: 31,
    errorCount: 8,
    createdAt: '5 days ago',
  },
  {
    id: '5',
    name: 'Data Analyst',
    model: 'gpt-4o-mini',
    status: 'active',
    tools: ['Code Interpreter', 'Database', 'File Edit'],
    description: 'Analyzes datasets, generates visualizations and statistical reports',
    recentTasks: [
      { id: 't17', description: 'Analyze Q4 sales performance', status: 'running', timestamp: '5 min ago', duration: '5m 22s' },
      { id: 't18', description: 'Generate customer segmentation report', status: 'completed', timestamp: '2 hours ago', duration: '28m 15s', output: 'Identified 5 customer segments with behavioral patterns' },
      { id: 't19', description: 'Create revenue forecast model', status: 'completed', timestamp: '8 hours ago', duration: '41m 03s', output: 'ARIMA model with 92% accuracy on validation set' },
    ],
    memoryUsage: 54,
    cpuUsage: 71,
    uptime: '6h 42m',
    totalTasksCompleted: 63,
    errorCount: 1,
    createdAt: '10 days ago',
  },
]

const STATUS_STYLES = {
  active: {
    color: 'text-hermes-success',
    bg: 'bg-hermes-success/10',
    border: 'border-hermes-success/30',
    icon: Activity,
    dotClass: 'bg-hermes-success animate-pulse-dot',
    glowClass: 'shadow-hermes-success/20',
    label: 'Active',
  },
  idle: {
    color: 'text-muted-foreground',
    bg: 'bg-muted/10',
    border: 'border-hermes-border',
    icon: CheckCircle,
    dotClass: 'bg-muted-foreground',
    glowClass: '',
    label: 'Idle',
  },
  error: {
    color: 'text-hermes-error',
    bg: 'bg-hermes-error/10',
    border: 'border-hermes-error/30',
    icon: AlertCircle,
    dotClass: 'bg-hermes-error animate-pulse-dot',
    glowClass: 'shadow-hermes-error/20',
    label: 'Error',
  },
}

const TASK_STATUS_STYLES = {
  completed: { icon: CheckCircle, color: 'text-hermes-success', bg: 'bg-hermes-success/5' },
  running: { icon: Loader2, color: 'text-hermes-gold', bg: 'bg-hermes-gold/5' },
  failed: { icon: AlertCircle, color: 'text-hermes-error', bg: 'bg-hermes-error/5' },
}

const FILTER_TABS: { key: StatusFilter; label: string; icon: typeof Users }[] = [
  { key: 'all', label: 'All', icon: Users },
  { key: 'active', label: 'Active', icon: Activity },
  { key: 'idle', label: 'Idle', icon: CheckCircle },
  { key: 'error', label: 'Error', icon: AlertCircle },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getResourceBarColor(value: number): string {
  if (value >= 80) return '#FF6B6B'
  if (value >= 50) return '#FFA500'
  return '#4dd0e1'
}

function getResourceIndicatorColor(value: number): string {
  if (value >= 80) return '#FF6B6B'
  if (value >= 50) return '#FFA500'
  return '#4dd0e1'
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ResourceBar({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Cpu }) {
  const barColor = getResourceBarColor(value)
  const textColor = getResourceIndicatorColor(value)
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Icon className="w-3.5 h-3.5" />
          {label}
        </div>
        <span className="text-[11px] font-mono font-semibold" style={{ color: textColor }}>{value}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-hermes-bg overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: barColor }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

function StatusDot({ status }: { status: Agent['status'] }) {
  const style = STATUS_STYLES[status]
  return (
    <span className="relative flex h-2.5 w-2.5">
      {status === 'active' && (
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-50 ${style.dotClass}`} />
      )}
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${style.dotClass}`} />
    </span>
  )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function AgentsPanel() {
  const [agents, setAgents] = useState<Agent[]>(MOCK_AGENTS)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Create Agent dialog
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newAgentName, setNewAgentName] = useState('')
  const [newAgentDesc, setNewAgentDesc] = useState('')
  const [newAgentModel, setNewAgentModel] = useState('hermes-3-llama-3.1-70b')

  // Detail dialog
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [detailTab, setDetailTab] = useState<'overview' | 'history' | 'config'>('overview')

  // Delegate Task dialog
  const [delegateOpen, setDelegateOpen] = useState(false)
  const [delegateAgent, setDelegateAgent] = useState<Agent | null>(null)
  const [delegateTask, setDelegateTask] = useState('')
  const [delegatePriority, setDelegatePriority] = useState('medium')
  const [delegateDuration, setDelegateDuration] = useState('')
  const [delegateTools, setDelegateTools] = useState<string[]>([])

  // ---- Derived data ----
  const filteredAgents = useMemo(() => {
    let result = agents
    if (statusFilter !== 'all') {
      result = result.filter((a) => a.status === statusFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.model.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.tools.some((t) => t.toLowerCase().includes(q))
      )
    }
    return result
  }, [agents, statusFilter, searchQuery])

  const counts = useMemo(
    () => ({
      all: agents.length,
      active: agents.filter((a) => a.status === 'active').length,
      idle: agents.filter((a) => a.status === 'idle').length,
      error: agents.filter((a) => a.status === 'error').length,
    }),
    [agents]
  )

  // ---- Handlers ----
  const addAgent = useCallback(() => {
    if (!newAgentName.trim()) return
    const newAgent: Agent = {
      id: `agent-${Date.now()}`,
      name: newAgentName.trim(),
      model: newAgentModel,
      status: 'idle',
      tools: ['Terminal', 'File Edit'],
      description: newAgentDesc.trim() || 'Custom agent',
      recentTasks: [],
      memoryUsage: 0,
      cpuUsage: 0,
      uptime: '0h 0m',
      totalTasksCompleted: 0,
      errorCount: 0,
      createdAt: 'Just now',
    }
    setAgents((prev) => [...prev, newAgent])
    setNewAgentName('')
    setNewAgentDesc('')
    setNewAgentModel('hermes-3-llama-3.1-70b')
    setDialogOpen(false)
    toast.success('Agent Created', { description: `${newAgent.name} is ready and idle.` })
  }, [newAgentName, newAgentDesc, newAgentModel])

  const openDetail = useCallback((agent: Agent) => {
    setSelectedAgent(agent)
    setDetailTab('overview')
    setDetailOpen(true)
  }, [])

  const openDelegate = useCallback((agent: Agent) => {
    setDelegateAgent(agent)
    setDelegateTools([...agent.tools])
    setDelegateTask('')
    setDelegatePriority('medium')
    setDelegateDuration('')
    setDelegateOpen(true)
  }, [])

  const handleDelegate = useCallback(() => {
    if (!delegateTask.trim() || !delegateAgent) return
    setAgents((prev) =>
      prev.map((a) =>
        a.id === delegateAgent.id
          ? {
              ...a,
              status: 'active' as const,
              recentTasks: [
                { id: `task-${Date.now()}`, description: delegateTask.trim(), status: 'running' as const, timestamp: 'Just now' },
                ...a.recentTasks.slice(0, 9),
              ],
            }
          : a
      )
    )
    setDelegateOpen(false)
    toast.success('Task Delegated', { description: `Task assigned to ${delegateAgent.name} successfully.` })
  }, [delegateTask, delegateAgent])

  const toggleTool = useCallback((tool: string) => {
    setDelegateTools((prev) => (prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]))
  }, [])

  const terminateAgent = useCallback((id: string) => {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'idle' as const, cpuUsage: 0 } : a)))
    setDetailOpen(false)
    toast.success('Agent Terminated', { description: 'The agent has been stopped and returned to idle state.' })
  }, [])

  const restartAgent = useCallback((id: string) => {
    setAgents((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'active' as const,
              cpuUsage: Math.floor(Math.random() * 40) + 30,
              memoryUsage: Math.max(a.memoryUsage, 15),
              errorCount: 0,
            }
          : a
      )
    )
    toast.success('Agent Restarted', { description: 'The agent has been restarted and is now active.' })
  }, [])

  // Keep selectedAgent in sync with agents state
  const currentSelectedAgent = useMemo(
    () => (selectedAgent ? agents.find((a) => a.id === selectedAgent.id) ?? selectedAgent : null),
    [selectedAgent, agents]
  )

  // ---- Render ----
  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-full flex flex-col p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-hermes-gold">Agents</h2>
          <Button
            size="sm"
            className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8 shadow-md shadow-hermes-gold/20 transition-all duration-200"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1" /> Create Agent
          </Button>
        </div>

        {/* Command Center Overview */}
        <Card className="bg-hermes-surface border-hermes-bronze/30 mb-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-hermes-amber flex items-center gap-2">
              <Zap className="w-4 h-4" /> Command Center
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-4 gap-3 text-center">
              <div>
                <div className="text-lg font-bold text-hermes-gold flex items-center justify-center gap-1"><Users className="w-3.5 h-3.5" />{counts.all}</div>
                <div className="text-xs text-muted-foreground">Total</div>
              </div>
              <div>
                <div className="text-lg font-bold text-hermes-success flex items-center justify-center gap-1"><Activity className="w-3.5 h-3.5" />{counts.active}</div>
                <div className="text-xs text-muted-foreground">Active</div>
              </div>
              <div>
                <div className="text-lg font-bold text-muted-foreground flex items-center justify-center gap-1"><CheckCircle className="w-3.5 h-3.5" />{counts.idle}</div>
                <div className="text-xs text-muted-foreground">Idle</div>
              </div>
              <div>
                <div className="text-lg font-bold text-hermes-error flex items-center justify-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{counts.error}</div>
                <div className="text-xs text-muted-foreground">Error</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search + Filter */}
        <div className="mb-3 space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search agents by name, model, or tool..."
              className="pl-8 h-8 bg-hermes-surface border-hermes-border text-hermes-cornsilk text-xs placeholder:text-muted-foreground/60"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-cornsilk transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status filter tabs */}
          <div className="flex gap-1.5">
            {FILTER_TABS.map((tab) => {
              const isActive = statusFilter === tab.key
              const TabIcon = tab.icon
              return (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all
                    ${
                      isActive
                        ? tab.key === 'active'
                          ? 'bg-hermes-success/15 text-hermes-success border border-hermes-success/30'
                          : tab.key === 'error'
                            ? 'bg-hermes-error/15 text-hermes-error border border-hermes-error/30'
                            : tab.key === 'idle'
                              ? 'bg-muted/20 text-muted-foreground border border-hermes-border'
                              : 'bg-hermes-gold/15 text-hermes-gold border border-hermes-gold/30'
                        : 'bg-hermes-bg text-muted-foreground border border-transparent hover:border-hermes-border hover:text-hermes-cornsilk'
                    }
                  `}
                >
                  <TabIcon className="w-3 h-3" />
                  {tab.label}
                  <span
                    className={`
                      ml-0.5 text-[10px] font-mono px-1 py-0.5 rounded-full
                      ${isActive ? 'bg-white/10' : 'bg-hermes-border/50'}
                    `}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Agent Cards */}
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 min-h-0">
          <AnimatePresence mode="popLayout">
            {filteredAgents.length > 0 ? (
              filteredAgents.map((agent) => {
                const statusStyle = STATUS_STYLES[agent.status]
                const StatusIcon = statusStyle.icon

                return (
                  <motion.div
                    key={agent.id}
                    layout
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card
                      className={`bg-hermes-surface border-hermes-border hover-lift hover-glow cursor-pointer group ${
                        agent.status === 'active' ? 'ring-1 ring-hermes-success/10' : ''
                      }`}
                      onClick={() => openDetail(agent)}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="relative">
                              <div
                                className={`w-9 h-9 rounded-lg ${statusStyle.bg} border ${statusStyle.border} flex items-center justify-center transition-all group-hover:scale-105`}
                              >
                                <Bot className={`w-5 h-5 ${statusStyle.color}`} />
                              </div>
                              {/* Animated status indicator */}
                              <div className="absolute -top-1 -right-1">
                                <StatusDot status={agent.status} />
                              </div>
                            </div>
                            <div>
                              <CardTitle className="text-sm font-bold text-hermes-gold group-hover:text-hermes-amber transition-colors">
                                {agent.name}
                              </CardTitle>
                              <CardDescription className="text-[10px] font-mono text-muted-foreground/60">{agent.model}</CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className={`text-[11px] border ${statusStyle.border} ${statusStyle.color}`}
                            >
                              <StatusIcon
                                className={`w-3 h-3 mr-1 ${agent.status === 'active' ? 'animate-spin-slow' : ''}`}
                              />
                              {agent.status}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0 space-y-3">
                        <p className="text-xs text-muted-foreground">{agent.description}</p>

                        {/* Tools */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {agent.tools.map((tool) => (
                            <Badge
                              key={tool}
                              variant="outline"
                              className="text-[10px] border-hermes-border text-hermes-teal"
                            >
                              <Wrench className="w-3 h-3 mr-0.5" />
                              {tool}
                            </Badge>
                          ))}
                        </div>

                        {/* Resource usage bars */}
                        <div className="space-y-2">
                          <ResourceBar label="CPU" value={agent.cpuUsage} icon={Cpu} />
                          <ResourceBar label="Memory" value={agent.memoryUsage} icon={HardDrive} />
                        </div>

                        {/* Quick stats row */}
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Running for {agent.uptime}
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {agent.totalTasksCompleted} tasks
                          </span>
                          {agent.errorCount > 0 && (
                            <span className="flex items-center gap-1 text-hermes-error">
                              <AlertCircle className="w-3 h-3" />
                              {agent.errorCount} errors
                            </span>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 pt-1 border-t border-hermes-border/50">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs px-2 border border-solid border-hermes-border text-muted-foreground hover:text-hermes-gold hover:border-hermes-gold/30"
                            onClick={(e) => {
                              e.stopPropagation()
                              openDelegate(agent)
                            }}
                          >
                            <Send className="w-3 h-3 mr-1" /> Delegate
                          </Button>
                          <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground ml-1">
                            {agent.recentTasks.length} tasks
                          </Badge>

                          {agent.status === 'active' && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs px-2 border border-solid border-hermes-error/30 text-hermes-error hover:bg-hermes-error/20 hover:border-hermes-error/50 cursor-pointer transition-all duration-200"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    terminateAgent(agent.id)
                                  }}
                                >
                                  <StopCircle className="w-3 h-3 mr-1" /> Terminate
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Stop this agent and return to idle</TooltipContent>
                            </Tooltip>
                          )}

                          {(agent.status === 'error' || agent.status === 'idle') && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs px-2 border border-solid border-hermes-teal/30 text-hermes-teal hover:bg-hermes-teal/20 hover:border-hermes-teal/50 cursor-pointer transition-all duration-200"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    restartAgent(agent.id)
                                  }}
                                >
                                  <RotateCcw className="w-3 h-3 mr-1" /> Restart
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                {agent.status === 'error' ? 'Restart to recover from error' : 'Activate this agent'}
                              </TooltipContent>
                            </Tooltip>
                          )}

                          <div className="ml-auto">
                            <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-hermes-gold transition-colors" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <Bot className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground mb-1">No agents found</p>
                <p className="text-xs text-muted-foreground/60">
                  {searchQuery
                    ? `No results for "${searchQuery}"`
                    : `No ${statusFilter} agents`}
                </p>
                {(searchQuery || statusFilter !== 'all') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-3 text-xs text-hermes-gold hover:text-hermes-amber"
                    onClick={() => {
                      setSearchQuery('')
                      setStatusFilter('all')
                    }}
                  >
                    Clear filters
                  </Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ================================================================== */}
        {/* Create Agent Dialog                                                 */}
        {/* ================================================================== */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-hermes-surface border-hermes-border max-w-md">
            <DialogHeader>
              <DialogTitle className="text-hermes-gold flex items-center gap-2">
                <Plus className="w-4 h-4" /> Create Agent
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Configure a new AI agent to add to your fleet
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Agent Name *</label>
                <Input
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  placeholder="My Agent"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                <Textarea
                  value={newAgentDesc}
                  onChange={(e) => setNewAgentDesc(e.target.value)}
                  placeholder="What does this agent do?"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk resize-none"
                  rows={2}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Model</label>
                <Select value={newAgentModel} onValueChange={setNewAgentModel}>
                  <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-hermes-surface border-hermes-border">
                    <SelectItem value="hermes-3-llama-3.1-70b">Hermes 3 Llama 3.1 70B</SelectItem>
                    <SelectItem value="hermes-3-llama-3.1-8b">Hermes 3 Llama 3.1 8B</SelectItem>
                    <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                    <SelectItem value="claude-3.5-sonnet">Claude 3.5 Sonnet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-hermes-border text-muted-foreground"
              >
                Cancel
              </Button>
              <Button
                onClick={addAgent}
                disabled={!newAgentName.trim()}
                className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold disabled:opacity-40"
              >
                <Plus className="w-4 h-4 mr-1" /> Create Agent
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ================================================================== */}
        {/* Agent Detail Dialog                                                 */}
        {/* ================================================================== */}
        <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
          <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
            <AnimatePresence>
              {currentSelectedAgent && (() => {
                const agent = currentSelectedAgent
                const statusStyle = STATUS_STYLES[agent.status]
                return (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col min-h-0"
                  >
                    <DialogHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div
                              className={`w-12 h-12 rounded-xl ${statusStyle.bg} border ${statusStyle.border} flex items-center justify-center`}
                            >
                              <Bot className={`w-6 h-6 ${statusStyle.color}`} />
                            </div>
                            <div className="absolute -top-1 -right-1">
                              <StatusDot status={agent.status} />
                            </div>
                          </div>
                          <div>
                            <DialogTitle className="text-lg text-hermes-gold">{agent.name}</DialogTitle>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge
                                variant="outline"
                                className="text-[10px] border-hermes-border text-hermes-teal"
                              >
                                {agent.model}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={`text-[11px] border ${statusStyle.border} ${statusStyle.color}`}
                              >
                                {agent.status}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground">Created {agent.createdAt}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </DialogHeader>

                    {/* Detail tabs */}
                    <div className="flex gap-1 mt-4 mb-3 border-b border-hermes-border/50 pb-2">
                      {([
                        { key: 'overview' as const, label: 'Overview', icon: BarChart3 },
                        { key: 'history' as const, label: 'Task History', icon: History },
                        { key: 'config' as const, label: 'Config', icon: Settings2 },
                      ]).map((tab) => {
                        const TabIcon = tab.icon
                        return (
                          <button
                            key={tab.key}
                            onClick={() => setDetailTab(tab.key)}
                            className={`
                              flex items-center gap-1.5 px-3 py-1.5 rounded-t-md text-xs font-medium transition-all
                              ${
                                detailTab === tab.key
                                  ? 'text-hermes-gold bg-hermes-gold/10 border-b-2 border-hermes-gold'
                                  : 'text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-bg'
                              }
                            `}
                          >
                            <TabIcon className="w-3.5 h-3.5" />
                            {tab.label}
                          </button>
                        )
                      })}
                    </div>

                    {/* Tab content */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0 space-y-4">
                      {/* ---- Overview Tab ---- */}
                      {detailTab === 'overview' && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <p className="text-sm text-hermes-cornsilk">{agent.description}</p>

                          {/* Stats */}
                          <div className="grid grid-cols-4 gap-2">
                            <div className="p-2.5 rounded-lg bg-hermes-bg border border-hermes-border text-center">
                              <Cpu className="w-4 h-4 text-hermes-teal mx-auto mb-1" />
                              <div className="text-xs text-hermes-cornsilk font-medium">{agent.cpuUsage}%</div>
                              <div className="text-[9px] text-muted-foreground">CPU</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-hermes-bg border border-hermes-border text-center">
                              <HardDrive className="w-4 h-4 text-hermes-amber mx-auto mb-1" />
                              <div className="text-xs text-hermes-cornsilk font-medium">{agent.memoryUsage}%</div>
                              <div className="text-[9px] text-muted-foreground">Memory</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-hermes-bg border border-hermes-border text-center">
                              <CheckCircle className="w-4 h-4 text-hermes-success mx-auto mb-1" />
                              <div className="text-xs text-hermes-cornsilk font-medium">{agent.totalTasksCompleted}</div>
                              <div className="text-[9px] text-muted-foreground">Completed</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-hermes-bg border border-hermes-border text-center">
                              <Clock className="w-4 h-4 text-hermes-gold mx-auto mb-1" />
                              <div className="text-xs text-hermes-cornsilk font-medium">{agent.uptime}</div>
                              <div className="text-[9px] text-muted-foreground">Uptime</div>
                            </div>
                          </div>

                          {/* Resource bars */}
                          <div className="space-y-3">
                            <ResourceBar label="CPU Usage" value={agent.cpuUsage} icon={Cpu} />
                            <ResourceBar label="Memory Usage" value={agent.memoryUsage} icon={HardDrive} />
                          </div>

                          {/* Tools */}
                          <div>
                            <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">
                              Available Tools
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              {agent.tools.map((tool) => (
                                <Badge
                                  key={tool}
                                  variant="outline"
                                  className="text-[10px] border-hermes-success/30 text-hermes-success"
                                >
                                  <CheckCircle className="w-3 h-3 mr-0.5" /> {tool}
                                </Badge>
                              ))}
                              {ALL_TOOLS.filter((t) => !agent.tools.includes(t)).map((tool) => (
                                <Badge
                                  key={tool}
                                  variant="outline"
                                  className="text-[10px] border-hermes-border text-muted-foreground opacity-50"
                                >
                                  <X className="w-3 h-3 mr-0.5" /> {tool}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          {/* Error summary */}
                          {agent.errorCount > 0 && (
                            <div className="p-3 rounded-lg bg-hermes-error/5 border border-hermes-error/20">
                              <div className="flex items-center gap-2 text-xs text-hermes-error font-medium">
                                <AlertCircle className="w-4 h-4" />
                                {agent.errorCount} error{agent.errorCount > 1 ? 's' : ''} recorded
                              </div>
                              <p className="text-[10px] text-muted-foreground mt-1">
                                Last error: {agent.recentTasks.find((t) => t.status === 'failed')?.output ?? 'Unknown'}
                              </p>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* ---- Task History Tab ---- */}
                      {detailTab === 'history' && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-2"
                        >
                          {agent.recentTasks.length > 0 ? (
                            <>
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider">
                                  Task History
                                </h4>
                                <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">
                                  {agent.recentTasks.length} task{agent.recentTasks.length > 1 ? 's' : ''}
                                </Badge>
                              </div>
                              {agent.recentTasks.map((task) => {
                                const taskStyle = TASK_STATUS_STYLES[task.status]
                                const TaskIcon = taskStyle.icon
                                return (
                                  <div
                                    key={task.id}
                                    className={`p-2.5 rounded-lg ${taskStyle.bg} border border-hermes-border/50`}
                                  >
                                    <div className="flex items-start gap-2">
                                      <TaskIcon
                                        className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${taskStyle.color} ${
                                          task.status === 'running' ? 'animate-spin' : ''
                                        }`}
                                      />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs text-hermes-cornsilk font-medium truncate">
                                          {task.description}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1">
                                          <Badge
                                            variant="outline"
                                            className={`text-[9px] ${taskStyle.color} border-current/20`}
                                          >
                                            {task.status}
                                          </Badge>
                                          <span className="text-[10px] text-muted-foreground">{task.timestamp}</span>
                                          {task.duration && (
                                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                              <Timer className="w-2.5 h-2.5" />
                                              {task.duration}
                                            </span>
                                          )}
                                        </div>
                                        {task.output && (
                                          <p className="text-[10px] text-muted-foreground mt-1.5 pl-0.5 border-l-2 border-hermes-border">
                                            {task.output}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )
                              })}
                            </>
                          ) : (
                            <div className="flex flex-col items-center py-8 text-center">
                              <History className="w-8 h-8 text-muted-foreground/30 mb-2" />
                              <p className="text-xs text-muted-foreground">No task history yet</p>
                              <p className="text-[10px] text-muted-foreground/60">
                                Delegate a task to this agent to see history
                              </p>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* ---- Config Tab ---- */}
                      {detailTab === 'config' && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <div>
                            <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">
                              Configuration
                            </h4>
                            <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border space-y-2.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">Model</span>
                                <span className="text-hermes-cornsilk font-mono">{agent.model}</span>
                              </div>
                              <Separator className="bg-hermes-border/50" />
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">Memory Limit</span>
                                <span className="text-hermes-cornsilk">512 MB</span>
                              </div>
                              <Separator className="bg-hermes-border/50" />
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">Max Concurrent Tasks</span>
                                <span className="text-hermes-cornsilk">3</span>
                              </div>
                              <Separator className="bg-hermes-border/50" />
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">Timeout</span>
                                <span className="text-hermes-cornsilk">30 min</span>
                              </div>
                              <Separator className="bg-hermes-border/50" />
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">Retry on Error</span>
                                <span className="text-hermes-success text-[10px]">Enabled</span>
                              </div>
                              <Separator className="bg-hermes-border/50" />
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">Created</span>
                                <span className="text-hermes-cornsilk">{agent.createdAt}</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">
                              Permissions
                            </h4>
                            <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border space-y-2.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground flex items-center gap-1.5">
                                  <Shield className="w-3 h-3" /> Network Access
                                </span>
                                <span className="text-hermes-success text-[10px]">Allowed</span>
                              </div>
                              <Separator className="bg-hermes-border/50" />
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground flex items-center gap-1.5">
                                  <Shield className="w-3 h-3" /> File System Access
                                </span>
                                <span className="text-hermes-success text-[10px]">Allowed</span>
                              </div>
                              <Separator className="bg-hermes-border/50" />
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground flex items-center gap-1.5">
                                  <Shield className="w-3 h-3" /> Execute Commands
                                </span>
                                <span className="text-hermes-warning text-[10px]">Restricted</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Action buttons at bottom of detail dialog */}
                    <div className="pt-3 mt-2 border-t border-hermes-border/50 flex gap-2">
                      {agent.status === 'active' && (
                        <Button
                          variant="destructive"
                          size="sm"
                          className="flex-1 bg-hermes-error/20 text-hermes-error hover:bg-hermes-error/30 border border-hermes-error/30"
                          onClick={() => terminateAgent(agent.id)}
                        >
                          <StopCircle className="w-4 h-4 mr-1" /> Terminate
                        </Button>
                      )}
                      {(agent.status === 'error' || agent.status === 'idle') && (
                        <Button
                          size="sm"
                          className="flex-1 bg-hermes-teal/20 text-hermes-teal hover:bg-hermes-teal/30 border border-hermes-teal/30"
                          onClick={() => {
                            restartAgent(agent.id)
                            setDetailOpen(false)
                          }}
                        >
                          <RotateCcw className="w-4 h-4 mr-1" /> Restart Agent
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 border-hermes-border text-muted-foreground hover:text-hermes-gold hover:border-hermes-gold/30"
                        onClick={() => {
                          setDetailOpen(false)
                          setTimeout(() => openDelegate(agent), 150)
                        }}
                      >
                        <Send className="w-4 h-4 mr-1" /> Delegate Task
                      </Button>
                    </div>
                  </motion.div>
                )
              })()}
            </AnimatePresence>
          </DialogContent>
        </Dialog>

        {/* ================================================================== */}
        {/* Delegate Task Dialog                                                */}
        {/* ================================================================== */}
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
                <div
                  className={`w-7 h-7 rounded-md ${delegateAgent ? STATUS_STYLES[delegateAgent.status].bg : ''} flex items-center justify-center`}
                >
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
                    <label
                      key={tool}
                      className="flex items-center gap-2 text-xs text-hermes-cornsilk cursor-pointer"
                    >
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
                        <span className="flex items-center gap-1">
                          <Flag className="w-3 h-3 text-hermes-success" /> Low
                        </span>
                      </SelectItem>
                      <SelectItem value="medium">
                        <span className="flex items-center gap-1">
                          <Flag className="w-3 h-3 text-hermes-warning" /> Medium
                        </span>
                      </SelectItem>
                      <SelectItem value="high">
                        <span className="flex items-center gap-1">
                          <Flag className="w-3 h-3 text-hermes-error" /> High
                        </span>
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
              <Button
                onClick={handleDelegate}
                className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold"
              >
                <Send className="w-4 h-4 mr-1" /> Delegate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  )
}

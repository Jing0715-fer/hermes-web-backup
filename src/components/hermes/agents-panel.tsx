'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

interface Agent {
  id: string
  name: string
  model: string
  status: 'active' | 'idle' | 'error'
  tools: string[]
  description: string
}

const MOCK_AGENTS: Agent[] = [
  {
    id: '1',
    name: 'Research Agent',
    model: 'hermes-3-llama-3.1-70b',
    status: 'active',
    tools: ['Web Search', 'Browser', 'File Edit'],
    description: 'Performs deep research on any topic with web search and analysis',
  },
  {
    id: '2',
    name: 'Code Assistant',
    model: 'gpt-4o',
    status: 'idle',
    tools: ['Terminal', 'File Edit', 'Code Interpreter'],
    description: 'Writes, reviews, and debugs code across multiple languages',
  },
  {
    id: '3',
    name: 'Task Orchestrator',
    model: 'claude-3.5-sonnet',
    status: 'idle',
    tools: ['Terminal', 'File Edit', 'Web Search'],
    description: 'Breaks down complex tasks and coordinates between agents',
  },
  {
    id: '4',
    name: 'Documentation Bot',
    model: 'hermes-3-llama-3.1-8b',
    status: 'error',
    tools: ['File Edit', 'Web Search'],
    description: 'Generates and maintains project documentation',
  },
]

const STATUS_STYLES = {
  active: { color: 'text-hermes-success', bg: 'bg-hermes-success/10', border: 'border-hermes-success/30', icon: Activity },
  idle: { color: 'text-muted-foreground', bg: 'bg-muted/10', border: 'border-hermes-border', icon: CheckCircle },
  error: { color: 'text-hermes-error', bg: 'bg-hermes-error/10', border: 'border-hermes-error/30', icon: AlertCircle },
}

export function AgentsPanel() {
  const [agents, setAgents] = useState<Agent[]>(MOCK_AGENTS)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newAgentName, setNewAgentName] = useState('')
  const [newAgentDesc, setNewAgentDesc] = useState('')

  const addAgent = () => {
    if (!newAgentName.trim()) return
    const newAgent: Agent = {
      id: `agent-${Date.now()}`,
      name: newAgentName.trim(),
      model: 'hermes-3-llama-3.1-70b',
      status: 'idle',
      tools: ['Terminal', 'File Edit'],
      description: newAgentDesc.trim() || 'Custom agent',
    }
    setAgents((prev) => [...prev, newAgent])
    setNewAgentName('')
    setNewAgentDesc('')
    setDialogOpen(false)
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
            <DialogTrigger asChild>
              <Button size="sm" className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8">
                <Plus className="w-4 h-4 mr-1" /> New Agent
              </Button>
            </DialogTrigger>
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
              <Card className="bg-hermes-surface border-hermes-border hover:border-hermes-bronze/30 transition-colors">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-9 h-9 rounded-lg ${statusStyle.bg} border ${statusStyle.border} flex items-center justify-center`}>
                        <Bot className={`w-5 h-5 ${statusStyle.color}`} />
                      </div>
                      <div>
                        <CardTitle className="text-sm text-hermes-gold">{agent.name}</CardTitle>
                        <CardDescription className="text-[10px]">{agent.model}</CardDescription>
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-[10px] ${statusStyle.border} ${statusStyle.color}`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {agent.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground mb-2">{agent.description}</p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {agent.tools.map((tool) => (
                      <Badge key={tool} variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                        <Wrench className="w-3 h-3 mr-0.5" />
                        {tool}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <Button size="sm" variant="outline" className="h-7 text-xs border-hermes-border text-muted-foreground hover:text-hermes-gold">
                      <Send className="w-3 h-3 mr-1" /> Delegate Task
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

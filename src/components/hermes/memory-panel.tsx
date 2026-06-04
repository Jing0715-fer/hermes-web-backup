'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Brain,
  Save,
  FileText,
  User,
  Settings,
  Database,
  BarChart3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const MOCK_MEMORY = {
  'USER.md': {
    type: 'user',
    content: `# User Profile
- Name: Hermes User
- Preferred Language: English
- Coding Style: TypeScript, functional components
- Interests: AI, Web Development, Open Source
- Communication Style: Concise, technical`,
    updatedAt: Date.now() - 3600000,
  },
  'MEMORY.md': {
    type: 'memory',
    content: `# Persistent Memory
## Recent Context
- Working on Hermes Desktop web application
- Using Next.js 16 with App Router
- Theme: Dark mode with gold accents
- Preferred model: Hermes 3 Llama 3.1 70B

## Key Decisions
- Using Zustand for state management
- shadcn/ui for component library
- Streaming chat with tool activity display

## User Preferences
- Always use TypeScript strict mode
- Prefer functional components over class components
- Use Tailwind CSS for styling`,
    updatedAt: Date.now() - 7200000,
  },
  'SYSTEM.md': {
    type: 'system',
    content: `# System Instructions
You are Hermes, an advanced AI assistant created by Nous Research.

## Core Capabilities
- Code generation and analysis
- Web research and summarization
- File management and editing
- Task automation and scheduling

## Behavior Guidelines
- Be helpful, accurate, and concise
- Use markdown formatting for better readability
- Show tool activities transparently
- Ask for clarification when needed`,
    updatedAt: Date.now() - 86400000,
  },
}

export function MemoryPanel() {
  const [activeTab, setActiveTab] = useState('USER.md')
  const [editContent, setEditContent] = useState(MOCK_MEMORY['USER.md'].content)
  const [isEditing, setIsEditing] = useState(false)

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    setEditContent(MOCK_MEMORY[tab as keyof typeof MOCK_MEMORY]?.content || '')
    setIsEditing(false)
  }

  const stats = {
    totalEntries: Object.keys(MOCK_MEMORY).length,
    totalSize: Object.values(MOCK_MEMORY).reduce((acc, m) => acc + m.content.length, 0),
    lastUpdated: Math.max(...Object.values(MOCK_MEMORY).map((m) => m.updatedAt)),
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Memory</h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-hermes-border text-muted-foreground">
            <Database className="w-3 h-3 mr-1" />
            {stats.totalEntries} entries
          </Badge>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <Card className="bg-hermes-surface border-hermes-border">
          <CardContent className="p-3 text-center">
            <FileText className="w-5 h-5 mx-auto text-hermes-teal mb-1" />
            <div className="text-lg font-bold text-hermes-gold">{stats.totalEntries}</div>
            <div className="text-[10px] text-muted-foreground">Entries</div>
          </CardContent>
        </Card>
        <Card className="bg-hermes-surface border-hermes-border">
          <CardContent className="p-3 text-center">
            <BarChart3 className="w-5 h-5 mx-auto text-hermes-amber mb-1" />
            <div className="text-lg font-bold text-hermes-gold">{(stats.totalSize / 1024).toFixed(1)}</div>
            <div className="text-[10px] text-muted-foreground">KB Total</div>
          </CardContent>
        </Card>
        <Card className="bg-hermes-surface border-hermes-border">
          <CardContent className="p-3 text-center">
            <Save className="w-5 h-5 mx-auto text-hermes-success mb-1" />
            <div className="text-lg font-bold text-hermes-gold">Active</div>
            <div className="text-[10px] text-muted-foreground">Provider</div>
          </CardContent>
        </Card>
      </div>

      {/* Memory tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex-1 flex flex-col min-h-0">
        <TabsList className="bg-hermes-surface border border-hermes-border h-auto p-1">
          {Object.entries(MOCK_MEMORY).map(([key, val]) => (
            <TabsTrigger
              key={key}
              value={key}
              className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs"
            >
              {val.type === 'user' ? <User className="w-3 h-3 mr-1" /> : val.type === 'memory' ? <Brain className="w-3 h-3 mr-1" /> : <Settings className="w-3 h-3 mr-1" />}
              {key}
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.entries(MOCK_MEMORY).map(([key, val]) => (
          <TabsContent key={key} value={key} className="flex-1 min-h-0 mt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">
                Updated {new Date(val.updatedAt).toLocaleString()}
              </span>
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false)
                        setEditContent(val.content)
                      }}
                      className="h-7 text-xs border-hermes-border text-muted-foreground"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setIsEditing(false)}
                      className="h-7 text-xs bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold"
                    >
                      <Save className="w-3 h-3 mr-1" /> Save
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                    className="h-7 text-xs border-hermes-border text-muted-foreground hover:text-hermes-gold"
                  >
                    Edit
                  </Button>
                )}
              </div>
            </div>
            {isEditing ? (
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full h-64 p-3 rounded-lg bg-hermes-bg border border-hermes-border focus:border-hermes-bronze text-sm text-hermes-cornsilk font-mono resize-y outline-none"
              />
            ) : (
              <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border overflow-y-auto custom-scrollbar max-h-64">
                <pre className="text-sm text-hermes-cornsilk whitespace-pre-wrap font-mono">{val.content}</pre>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

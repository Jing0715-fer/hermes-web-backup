import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type PanelType = 'chat' | 'sessions' | 'files' | 'skills' | 'cron' | 'memory' | 'agents' | 'messaging' | 'voice' | 'profiles' | 'settings'

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
  toolActivities?: ToolActivity[]
  isStreaming?: boolean
}

export interface ToolActivity {
  id: string
  name: string
  status: 'running' | 'completed' | 'error'
  input?: string
  output?: string
  timestamp: number
}

export interface Session {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  messageCount: number
  model: string
}

export interface Skill {
  id: string
  name: string
  description: string
  category: string
  version: string
  author: string
  installed: boolean
  icon: string
}

export interface CronTask {
  id: string
  name: string
  schedule: string
  enabled: boolean
  nextRun: string
  lastRun?: string
  description: string
}

export interface Agent {
  id: string
  name: string
  model: string
  status: 'active' | 'idle' | 'error'
  tools: string[]
  description: string
}

export interface MemoryEntry {
  id: string
  title: string
  content: string
  type: 'user' | 'memory' | 'system'
  updatedAt: number
}

export interface Profile {
  id: string
  name: string
  isActive: boolean
  description: string
  hasIsolatedConfig: boolean
  hasIsolatedSkills: boolean
  hasIsolatedSessions: boolean
}

export interface MessagingChannel {
  id: string
  name: string
  type: 'telegram' | 'discord' | 'slack' | 'whatsapp' | 'signal' | 'email'
  connected: boolean
  status: 'online' | 'offline' | 'error'
}

export interface Settings {
  providers: ProviderSetting[]
  activeModel: string
  activeProvider: string
  tools: ToolSetting[]
  mcpServers: MCPServer[]
  theme: 'dark' | 'light'
  language: string
  voiceEnabled: boolean
}

export interface ProviderSetting {
  id: string
  name: string
  apiKey: string
  baseUrl?: string
  enabled: boolean
}

export interface ToolSetting {
  id: string
  name: string
  enabled: boolean
  description: string
}

export interface MCPServer {
  id: string
  name: string
  url: string
  enabled: boolean
}

export interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
  size?: number
  modified?: string
}

export const DEFAULT_SIDEBAR_ORDER: PanelType[] = [
  'chat', 'sessions', 'files', 'skills', 'cron', 'memory', 'agents', 'messaging', 'voice', 'profiles', 'settings'
]

interface AppState {
  // Navigation
  activePanel: PanelType
  sidebarExpanded: boolean
  mobileSidebarOpen: boolean
  sidebarOrder: PanelType[]
  sidebarLocked: boolean
  setActivePanel: (panel: PanelType) => void
  toggleSidebar: () => void
  setMobileSidebarOpen: (open: boolean) => void
  setSidebarOrder: (order: PanelType[]) => void
  setSidebarLocked: (locked: boolean) => void
  toggleSidebarLocked: () => void

  // Sessions
  sessions: Session[]
  activeSessionId: string | null
  setSessions: (sessions: Session[]) => void
  addSession: (session: Session) => void
  deleteSession: (id: string) => void
  setActiveSession: (id: string) => void

  // Messages
  messages: Record<string, Message[]>
  addMessage: (sessionId: string, message: Message) => void
  updateMessage: (sessionId: string, messageId: string, updates: Partial<Message>) => void
  clearMessages: (sessionId: string) => void

  // Chat
  isStreaming: boolean
  setIsStreaming: (streaming: boolean) => void
  selectedModel: string
  setSelectedModel: (model: string) => void

  // Voice
  voiceEnabled: boolean
  toggleVoice: () => void

  // Settings
  settings: Settings
  updateSettings: (updates: Partial<Settings>) => void

  // Preview rail
  showPreviewRail: boolean
  togglePreviewRail: () => void
}

const defaultSettings: Settings = {
  providers: [
    { id: 'openai', name: 'OpenAI', apiKey: '', enabled: true },
    { id: 'anthropic', name: 'Anthropic', apiKey: '', enabled: true },
    { id: 'openrouter', name: 'OpenRouter', apiKey: '', enabled: false },
    { id: 'nous', name: 'Nous Portal', apiKey: '', enabled: false },
    { id: 'ollama', name: 'Ollama (Local)', apiKey: '', baseUrl: 'http://localhost:11434', enabled: false },
  ],
  activeModel: 'hermes-3-llama-3.1-70b',
  activeProvider: 'nous',
  tools: [
    { id: 'web-search', name: 'Web Search', enabled: true, description: 'Search the web for information' },
    { id: 'browser', name: 'Browser', enabled: true, description: 'Browse and interact with web pages' },
    { id: 'terminal', name: 'Terminal', enabled: true, description: 'Execute terminal commands' },
    { id: 'file-edit', name: 'File Edit', enabled: true, description: 'Read and write files' },
    { id: 'code-interpreter', name: 'Code Interpreter', enabled: false, description: 'Execute Python code' },
    { id: 'image-gen', name: 'Image Generation', enabled: false, description: 'Generate images from text' },
  ],
  mcpServers: [
    { id: 'filesystem', name: 'Filesystem', url: 'localhost:3001', enabled: true },
  ],
  theme: 'dark',
  language: 'en',
  voiceEnabled: false,
}

const now = Date.now()

const defaultSessions: Session[] = [
  {
    id: 'session-1',
    name: 'Getting Started with Hermes',
    createdAt: now - 86400000,
    updatedAt: now - 3600000,
    messageCount: 3,
    model: 'hermes-3-llama-3.1-70b',
  },
  {
    id: 'session-2',
    name: 'Python Script Generation',
    createdAt: now - 172800000,
    updatedAt: now - 86400000,
    messageCount: 2,
    model: 'gpt-4o',
  },
  {
    id: 'session-3',
    name: 'Web Research - AI Trends',
    createdAt: now - 259200000,
    updatedAt: now - 172800000,
    messageCount: 4,
    model: 'claude-3.5-sonnet',
  },
]

const demoMessages: Record<string, Message[]> = {
  'session-1': [
    {
      id: 'msg-1',
      role: 'user',
      content: 'Hello! What can you help me with?',
      timestamp: now - 86400000,
    },
    {
      id: 'msg-2',
      role: 'assistant',
      content: `Hello! I'm **Hermes**, your AI agent workspace. Here's what I can help you with:

### 🔧 Core Capabilities
- **Code Generation** — Write production-ready code in Python, TypeScript, Go, and more
- **Web Research** — Search the web and synthesize information from multiple sources
- **File Management** — Read, write, and edit files in your project
- **Task Automation** — Schedule cron jobs and automate repetitive tasks
- **Multi-Agent Orchestration** — Delegate tasks to specialized sub-agents

### 🚀 Quick Start
Just ask me anything! For example:
- *"Write a Python script to analyze CSV data"*
- *"Search for the latest AI research papers"*
- *"Create a cron job to run backups daily"*

What would you like to work on?`,
      timestamp: now - 86390000,
      toolActivities: [],
    },
    {
      id: 'msg-3',
      role: 'user',
      content: 'Show me an example of a Python data processing script',
      timestamp: now - 3600000,
    },
    {
      id: 'msg-4',
      role: 'assistant',
      content: `Here's a Python script that processes CSV data with pandas:

\`\`\`python
import pandas as pd
from pathlib import Path

def process_csv(input_path: str, output_path: str) -> dict:
    """Process CSV file: clean, aggregate, and export."""
    # Read the data
    df = pd.read_csv(input_path)
    
    # Clean: remove duplicates and null values
    df_clean = df.drop_duplicates().dropna()
    
    # Aggregate: group by category and compute stats
    summary = df_clean.groupby('category').agg(
        count=('id', 'count'),
        avg_value=('value', 'mean'),
        total=('value', 'sum')
    ).reset_index()
    
    # Export results
    summary.to_csv(output_path, index=False)
    
    return {
        'rows_processed': len(df_clean),
        'categories_found': len(summary),
        'output_path': output_path
    }

if __name__ == '__main__':
    result = process_csv('data/input.csv', 'data/output.csv')
    print(f"Processed {result['rows_processed']} rows across {result['categories_found']} categories")
\`\`\`

**Key features:**
- 🧹 Data cleaning (duplicates + nulls)
- 📊 Aggregation by category
- 💾 Export to CSV
- 📝 Type hints and docstring

Want me to adapt this for your specific use case?`,
      timestamp: now - 3599000,
      toolActivities: [
        {
          id: 'tool-1',
          name: 'file_read',
          status: 'completed',
          input: 'Reading project structure...',
          output: 'Found 3 CSV files in /data directory',
          timestamp: now - 3599500,
        },
      ],
    },
  ],
  'session-2': [
    {
      id: 'msg-5',
      role: 'user',
      content: 'Generate a REST API with FastAPI',
      timestamp: now - 172800000,
    },
    {
      id: 'msg-6',
      role: 'assistant',
      content: `Here's a FastAPI REST API with CRUD operations:

\`\`\`python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List

app = FastAPI(title="Hermes API", version="1.0.0")

class Item(BaseModel):
    id: Optional[int] = None
    name: str
    description: Optional[str] = None
    price: float

items_db: dict[int, Item] = {}

@app.get("/items", response_model=List[Item])
async def list_items():
    return list(items_db.values())

@app.post("/items", response_model=Item, status_code=201)
async def create_item(item: Item):
    item.id = len(items_db) + 1
    items_db[item.id] = item
    return item
\`\`\`

This includes **Pydantic validation**, **async handlers**, and **OpenAPI docs** at \`/docs\`.`,
      timestamp: now - 172790000,
      toolActivities: [],
    },
  ],
  'session-3': [
    {
      id: 'msg-7',
      role: 'user',
      content: 'What are the latest trends in AI agents?',
      timestamp: now - 259200000,
    },
    {
      id: 'msg-8',
      role: 'assistant',
      content: `Based on my research, here are the top AI agent trends in 2025:

1. **Multi-Agent Systems** — Teams of specialized agents collaborating on complex tasks
2. **Persistent Memory** — Agents that learn and remember across sessions
3. **Tool Use & Function Calling** — Agents that can interact with external systems
4. **Autonomous Scheduling** — Self-scheduled tasks with natural language cron
5. **Cross-Platform Presence** — Same agent on Telegram, Discord, Slack, and web

The trend is clearly moving toward **autonomous, self-improving agents** that can delegate, schedule, and learn independently.`,
      timestamp: now - 259190000,
      toolActivities: [
        {
          id: 'tool-2',
          name: 'web_search',
          status: 'completed',
          input: 'AI agent trends 2025',
          output: 'Found 15 relevant articles from ArXiv, MIT Tech Review, and venture capital reports',
          timestamp: now - 259195000,
        },
      ],
    },
  ],
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Navigation
      activePanel: 'chat',
      sidebarExpanded: false,
      mobileSidebarOpen: false,
      sidebarOrder: DEFAULT_SIDEBAR_ORDER,
      sidebarLocked: true,
      setActivePanel: (panel) => set({ activePanel: panel, mobileSidebarOpen: false }),
      toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
      setSidebarOrder: (order) => set({ sidebarOrder: order }),
      setSidebarLocked: (locked) => set({ sidebarLocked: locked }),
      toggleSidebarLocked: () => set((state) => ({ sidebarLocked: !state.sidebarLocked })),


      // Sessions
      sessions: defaultSessions,
      activeSessionId: 'session-1',
      setSessions: (sessions) => set({ sessions }),
      addSession: (session) => set((state) => ({
        sessions: [session, ...state.sessions],
        activeSessionId: session.id,
        activePanel: 'chat',
      })),
      deleteSession: (id) => set((state) => ({
        sessions: state.sessions.filter((s) => s.id !== id),
        activeSessionId: state.activeSessionId === id
          ? state.sessions[0]?.id || null
          : state.activeSessionId,
      })),
      setActiveSession: (id) => set({ activeSessionId: id, activePanel: 'chat' }),

      // Messages
      messages: demoMessages,
      addMessage: (sessionId, message) => set((state) => ({
        messages: {
          ...state.messages,
          [sessionId]: [...(state.messages[sessionId] || []), message],
        },
      })),
      updateMessage: (sessionId, messageId, updates) => set((state) => ({
        messages: {
          ...state.messages,
          [sessionId]: (state.messages[sessionId] || []).map((m) =>
            m.id === messageId ? { ...m, ...updates } : m
          ),
        },
      })),
      clearMessages: (sessionId) => set((state) => ({
        messages: {
          ...state.messages,
          [sessionId]: [],
        },
      })),

      // Chat
      isStreaming: false,
      setIsStreaming: (streaming) => set({ isStreaming: streaming }),
      selectedModel: 'hermes-3-llama-3.1-70b',
      setSelectedModel: (model) => set({ selectedModel: model }),

      // Voice
      voiceEnabled: false,
      toggleVoice: () => set((state) => ({ voiceEnabled: !state.voiceEnabled })),

      // Settings
      settings: defaultSettings,
      updateSettings: (updates) => set((state) => ({
        settings: { ...state.settings, ...updates },
      })),

      // Preview rail
      showPreviewRail: false,
      togglePreviewRail: () => set((state) => ({ showPreviewRail: !state.showPreviewRail })),
    }),
    {
      name: 'hermes-store',
      partialize: (state) => ({
        sidebarOrder: state.sidebarOrder,
        sidebarLocked: state.sidebarLocked,
      }),
    }
  )
)

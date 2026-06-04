import { create } from 'zustand'

export type PanelType = 'chat' | 'sessions' | 'files' | 'skills' | 'cron' | 'memory' | 'agents' | 'messaging' | 'profiles' | 'settings'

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

interface AppState {
  // Navigation
  activePanel: PanelType
  sidebarExpanded: boolean
  setActivePanel: (panel: PanelType) => void
  toggleSidebar: () => void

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

const defaultSessions: Session[] = [
  {
    id: 'session-1',
    name: 'New Chat',
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now(),
    messageCount: 0,
    model: 'hermes-3-llama-3.1-70b',
  },
]

export const useAppStore = create<AppState>((set) => ({
  // Navigation
  activePanel: 'chat',
  sidebarExpanded: false,
  setActivePanel: (panel) => set({ activePanel: panel }),
  toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),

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
  messages: {},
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
}))

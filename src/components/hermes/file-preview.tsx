'use client'

import { useState, useCallback } from 'react'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  X,
  Copy,
  Check,
  Download,
  FileCode,
  FileText,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Eye,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

interface FilePreviewProps {
  fileName: string
  filePath: string
  content: string
  language?: string
  onClose: () => void
}

// Demo file contents for preview
const DEMO_FILES: Record<string, { content: string; language: string }> = {
  '/src/app/page.tsx': {
    language: 'tsx',
    content: `'use client'

import { useAppStore } from '@/lib/store'
import { Sidebar } from '@/components/hermes/sidebar'
import { ChatPanel } from '@/components/hermes/chat-panel'

export default function Home() {
  const { activePanel } = useAppStore()

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-hermes-bg">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <ChatPanel />
      </main>
    </div>
  )
}`,
  },
  '/src/lib/store.ts': {
    language: 'typescript',
    content: `import { create } from 'zustand'

export type PanelType = 'chat' | 'sessions' | 'files' | 'skills' | 'cron' | 'memory' | 'agents' | 'messaging' | 'profiles' | 'settings'

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
  toolActivities?: ToolActivity[]
  isStreaming?: boolean
}

interface AppState {
  activePanel: PanelType
  sidebarExpanded: boolean
  setActivePanel: (panel: PanelType) => void
  toggleSidebar: () => void
}

export const useAppStore = create<AppState>((set) => ({
  activePanel: 'chat',
  sidebarExpanded: false,
  setActivePanel: (panel) => set({ activePanel: panel }),
  toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
}))`,
  },
  '/package.json': {
    language: 'json',
    content: `{
  "name": "hermes-desktop-web",
  "version": "0.2.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "lint": "eslint ."
  },
  "dependencies": {
    "next": "^16.1.1",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zustand": "^5.0.6",
    "framer-motion": "^12.23.2",
    "z-ai-web-dev-sdk": "^0.0.18"
  }
}`,
  },
  '/README.md': {
    language: 'markdown',
    content: `# Hermes Desktop Web

A web-based clone of the Hermes Desktop application by Nous Research.

## Features

- **Chat Interface** — Real-time streaming chat with AI models
- **Session Management** — Multiple chat sessions with history
- **File Browser** — Navigate and preview project files
- **Skills Panel** — Install and manage AI skills
- **Cron Jobs** — Schedule automated tasks
- **Memory** — Persistent memory across sessions
- **Agents** — Multi-agent orchestration
- **Messaging** — Connect to Telegram, Discord, Slack
- **Profiles** — Isolated configuration profiles
- **Settings** — Full configuration management

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to use the application.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| ⌘K | Open Command Palette |
| ⌘N | New Session |
| ⌘B | Toggle Sidebar |
| ⌘⇧E | Export Chat |
| ⌘1-0 | Navigate Panels |

## Tech Stack

- Next.js 16 with App Router
- TypeScript 5
- Tailwind CSS 4
- shadcn/ui
- Zustand for state management
- Framer Motion for animations`,
  },
  '/src/app/globals.css': {
    language: 'css',
    content: `@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-hermes-gold: #FFD700;
  --color-hermes-bronze: #CD7F32;
  --color-hermes-teal: #4dd0e1;
  --color-hermes-bg: #0d1117;
  --color-hermes-sidebar: #161b22;
  --color-hermes-surface: #1c2128;
  --color-hermes-border: #30363d;
}

:root {
  --background: #0d1117;
  --foreground: #FFF8DC;
  --primary: #FFD700;
  --border: #30363d;
}

body {
  @apply bg-background text-foreground;
}`,
  },
}

function getLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() || ''
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    json: 'json',
    css: 'css',
    md: 'markdown',
    py: 'python',
    go: 'go',
    rs: 'rust',
    yaml: 'yaml',
    yml: 'yaml',
    toml: 'toml',
  }
  return langMap[ext] || 'text'
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded-md hover:bg-hermes-surface transition-colors"
      title="Copy code"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-hermes-success" />
      ) : (
        <Copy className="w-3.5 h-3.5 text-muted-foreground hover:text-hermes-cornsilk" />
      )}
    </button>
  )
}

export function FilePreviewPanel({
  fileName,
  filePath,
  content,
  language: propLanguage,
  onClose,
}: FilePreviewProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const language = propLanguage || getLanguageFromPath(filePath)
  const lineCount = content.split('\n').length
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === 'light'
  const codeBg = isLight ? '#f6f8fa' : '#0d1117'
  const lineNumColor = isLight ? '#8b949e' : '#484f58'

  const handleDownload = useCallback(() => {
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
  }, [content, fileName])

  return (
    <motion.div
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: isExpanded ? '100%' : 360, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="h-full border-l border-hermes-border bg-hermes-bg flex flex-col overflow-hidden flex-shrink-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 h-10 border-b border-hermes-border bg-hermes-sidebar/50 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {fileName.match(/\.(tsx?|jsx?)$/) ? (
            <FileCode className="w-4 h-4 text-hermes-teal flex-shrink-0" />
          ) : (
            <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          )}
          <span className="text-xs font-medium text-hermes-cornsilk truncate">{fileName}</span>
          <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground flex-shrink-0 h-4">
            {language}
          </Badge>
          <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground flex-shrink-0 h-4">
            {lineCount} lines
          </Badge>
        </div>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-gold" onClick={handleDownload}>
            <Download className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-gold" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </Button>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-error" onClick={onClose}>
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* File path breadcrumb */}
      <div className="px-3 py-1.5 border-b border-hermes-border bg-hermes-bg flex-shrink-0">
        <span className="text-[10px] text-muted-foreground font-mono">{filePath}</span>
      </div>

      {/* Code preview */}
      <ScrollArea className="flex-1">
        <div className="relative">
          <div className="absolute top-2 right-2 z-10">
            <CopyButton text={content} />
          </div>
          {language === 'markdown' ? (
            <div className={`p-4 prose prose-sm max-w-none ${isLight ? '' : 'prose-invert'}`}>
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          ) : (
            <SyntaxHighlighter
              style={oneDark}
              language={language}
              PreTag="div"
              showLineNumbers
              customStyle={{
                margin: 0,
                borderRadius: 0,
                background: codeBg,
                fontSize: '12px',
                padding: '12px',
              }}
              lineNumberStyle={{
                minWidth: '3em',
                paddingRight: '1em',
                color: lineNumColor,
                userSelect: 'none',
              }}
            >
              {content}
            </SyntaxHighlighter>
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="flex items-center justify-between px-3 py-1.5 border-t border-hermes-border bg-hermes-sidebar/50 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Eye className="w-3 h-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground">Preview</span>
        </div>
        <span className="text-[10px] text-muted-foreground">{(new Blob([content]).size / 1024).toFixed(1)} KB</span>
      </div>
    </motion.div>
  )
}

// Helper to get demo file content
export function getDemoFileContent(filePath: string): { content: string; language: string } | null {
  return DEMO_FILES[filePath] || null
}

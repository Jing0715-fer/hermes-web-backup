'use client'

// WebSocket bridge hermes integration

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import { useAppStore } from '@/lib/store'
import { useMounted } from '@/hooks/use-mounted'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  Send,
  Paperclip,
  AtSign,
  Mic,
  MicOff,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Loader2,
  Copy,
  Check,
  Bot,
  User,
  Wrench,
  Eye,
  X,
  Plus,
  Zap,
  PanelRightOpen,
  PanelRightClose,
  Upload,
  FileText,
  Folder,
  Globe,
  GitBranch,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  MessageSquare,
  Code,
  Terminal,
  Search,
  Sparkles,
  Download,
  Share,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { useTheme } from 'next-themes'
import { useI18n } from '@/lib/i18n'

// Build model list from store settings providers
function getModelsFromSettings(settings: any): Array<{ id: string; name: string; provider: string }> {
  const providers = settings?.providers || []
  const models: Array<{ id: string; name: string; provider: string }> = []
  for (const p of providers) {
    if (p.enabled && p.id) {
      // If provider has a models list, use those
      if (Array.isArray(p.models) && p.models.length > 0) {
        for (const m of p.models) {
          const modelId = typeof m === 'string' ? m : m.id || m.name
          const modelName = typeof m === 'string' ? m : m.name || m.id
          if (!modelId.startsWith(p.id + '/')) {
            models.push({ id: `${p.id}/${modelId}`, name: modelName, provider: p.name || p.id })
          } else {
            models.push({ id: modelId, name: modelName, provider: p.name || p.id })
          }
        }
      } else {
        // Use activeModel if it belongs to this provider
        const activeModel = settings.activeModel || ''
        if (activeModel.startsWith(p.id + '/')) {
          const modelName = activeModel.slice(p.id.length + 1)
          models.push({ id: activeModel, name: modelName, provider: p.name || p.id })
        } else {
          models.push({ id: `${p.id}/default`, name: p.name || p.id, provider: p.name || p.id })
        }
      }
    }
  }
  // Fallback if no providers configured
  if (models.length === 0) {
    return [
      { id: 'openrouter/owl-alpha', name: 'OpenRouter OWL Alpha', provider: 'OpenRouter' },
      { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
      { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
    ]
  }
  return models
}

// Reference items for @ popup
interface ReferenceItem {
  id: string
  name: string
  type: 'file' | 'folder' | 'url' | 'git'
  icon: React.ElementType
  path: string
}

const REFERENCE_ITEMS: ReferenceItem[] = [
  { id: '1', name: 'README.md', type: 'file', icon: FileText, path: '/project/README.md' },
  { id: '2', name: 'package.json', type: 'file', icon: FileText, path: '/project/package.json' },
  { id: '3', name: 'src/', type: 'folder', icon: Folder, path: '/project/src/' },
  { id: '4', name: 'components/', type: 'folder', icon: Folder, path: '/project/src/components/' },
  { id: '5', name: 'api/routes.ts', type: 'file', icon: FileText, path: '/project/src/app/api/routes.ts' },
  { id: '6', name: 'docs.nousresearch.com', type: 'url', icon: Globe, path: 'https://docs.nousresearch.com' },
  { id: '7', name: 'main...feature-x', type: 'git', icon: GitBranch, path: 'main...feature-x' },
  { id: '8', name: 'store.ts', type: 'file', icon: FileText, path: '/project/src/lib/store.ts' },
]

// Simulated tool activities
const SIMULATED_TOOLS = [
  {
    name: 'web_search',
    input: '{"query": "latest AI research papers 2025"}',
    output: '{"results": ["Attention Is All You Need - Revisited", "Scaling Laws for Neural Language Models Update", "Multi-modal Agent Architectures"], "count": 3}',
  },
  {
    name: 'file_read',
    input: '{"path": "/project/src/app/page.tsx"}',
    output: '{"content": "export default function Home() { ... }", "lines": 54}',
  },
  {
    name: 'terminal_execute',
    input: '{"command": "npm run build"}',
    output: '{"stdout": "Build completed successfully in 12.3s", "exitCode": 0}',
  },
  {
    name: 'browser_navigate',
    input: '{"url": "https://github.com/NousResearch"}',
    output: '{"title": "Nous Research - GitHub", "status": 200}',
  },
]

// Web Search result card component
interface SearchResult {
  position: number
  title: string
  url: string
  snippet: string
  domain: string
  date: string
}

function WebSearchCard({ query, results, isSearching }: { query: string; results: SearchResult[]; isSearching: boolean }) {
  const [expanded, setExpanded] = useState(true)
  const { t } = useI18n()

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="ml-6 my-2 rounded-lg border border-hermes-teal/30 bg-hermes-bg/50 overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-hermes-surface/50 transition-colors"
      >
        {isSearching ? (
          <Loader2 className="w-4 h-4 text-hermes-teal animate-spin" />
        ) : (
          <Globe className="w-4 h-4 text-hermes-teal" />
        )}
        <span className="text-sm font-medium text-hermes-teal">web_search</span>
        <Badge variant="outline" className="text-xs border-hermes-teal/30 text-hermes-teal">
          {isSearching ? t('chat.searching') : t('chat.results', { count: results.length })}
        </Badge>
        <span className="ml-auto text-muted-foreground text-xs truncate max-w-[200px]">&ldquo;{query}&rdquo;</span>
        <span className="ml-1">
          {expanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
        </span>
      </button>
      <AnimatePresence>
        {expanded && !isSearching && results.length > 0 && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-hermes-border overflow-hidden"
          >
            <div className="max-h-64 overflow-y-auto custom-scrollbar p-2 space-y-2">
              {results.map((result) => (
                <a
                  key={result.position}
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-2.5 rounded-lg hover:bg-hermes-surface/50 transition-colors group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-hermes-teal/60 font-mono">{result.domain}</span>
                    {result.date && (
                      <span className="text-[9px] text-muted-foreground/50">{result.date}</span>
                    )}
                  </div>
                  <div className="text-sm text-hermes-cornsilk group-hover:text-hermes-gold transition-colors font-medium truncate">
                    {result.title}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                    {result.snippet}
                  </div>
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// Suggestion chips for empty state
const SUGGESTION_CHIPS = [
  { label: 'chat.writeScript', icon: Code, category: 'chat.getStarted' },
  { label: 'chat.searchAI', icon: Search, category: 'chat.getStarted' },
  { label: 'chat.analyzeFiles', icon: FileText, category: 'chat.getStarted' },
  { label: 'chat.runCommand', icon: Terminal, category: 'chat.explore' },
  { label: 'chat.createCron', icon: Zap, category: 'chat.explore' },
  { label: 'chat.searchTrends', icon: Globe, category: 'chat.explore' },
]

function TypingIndicator() {
  return (
    <div className="flex gap-3 px-4 py-3">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-hermes-gold/20 to-hermes-bronze/20 border border-hermes-bronze/30 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Bot className="w-4 h-4 text-hermes-gold" />
      </div>
      <div className="flex items-center gap-1.5 px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-2.5 h-2.5 rounded-full bg-hermes-gold shadow-[0_0_8px_rgba(255,215,0,0.4),0_0_16px_rgba(255,215,0,0.2)]"
            animate={{
              y: [0, -8, 0],
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  )
}

function ToolActivityCard({ activity }: { activity: { id: string; name: string; status: string; input?: string; output?: string; timestamp: number } }) {
  const [expanded, setExpanded] = useState(false)
  const { t } = useI18n()

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="ml-6 my-2 rounded-lg border border-hermes-border border-l-[3px] border-l-hermes-teal bg-gradient-to-r from-hermes-teal/5 to-transparent overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-hermes-surface/50 transition-colors cursor-pointer"
      >
        {activity.status === 'running' ? (
          <Loader2 className="w-4 h-4 text-hermes-amber animate-spin" />
        ) : activity.status === 'completed' ? (
          <Check className="w-4 h-4 text-hermes-success" />
        ) : (
          <X className="w-4 h-4 text-hermes-error" />
        )}
        <Wrench className="w-4 h-4 text-hermes-teal" />
        <span className="text-sm font-medium text-hermes-teal">{activity.name}</span>
        <Badge variant="outline" className="text-xs border-hermes-border text-muted-foreground">
          {activity.status}
        </Badge>
        <span className="ml-auto">
          {expanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
        </span>
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-hermes-border overflow-hidden"
          >
            {activity.input && (
              <div className="px-3 py-2 border-b border-hermes-border">
                <span className="text-xs text-muted-foreground font-medium">{t('chat.input')}</span>
                <pre className="text-xs text-hermes-cornsilk mt-1 whitespace-pre-wrap font-mono bg-hermes-bg/50 p-2 rounded">{activity.input}</pre>
              </div>
            )}
            {activity.output && (
              <div className="px-3 py-2">
                <span className="text-xs text-muted-foreground font-medium">{t('chat.output')}</span>
                <pre className="text-xs text-hermes-cornsilk mt-1 whitespace-pre-wrap font-mono bg-hermes-bg/50 p-2 rounded">{activity.output}</pre>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button
      onClick={handleCopy}
      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-hermes-surface"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="flex items-center justify-center"
          >
            <Check className="w-3.5 h-3.5 text-hermes-success" />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.1 }}
            className="flex items-center justify-center"
          >
            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

function MessageActions({ content, messageId }: { content: string; messageId: string }) {
  const [copied, setCopied] = useState(false)
  const [thumbsUp, setThumbsUp] = useState(false)
  const [thumbsDown, setThumbsDown] = useState(false)
  const { t } = useI18n()

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRegenerate = () => {
    toast.info(t('chat.regenerate'), {
      description: t('chat.regenerateDesc'),
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className="flex items-center gap-0.5 mt-1"
    >
      <button
        onClick={handleCopy}
        className="p-1.5 rounded-md hover:bg-hermes-surface/80 active:scale-95 transition-colors"
        title={t('chat.copy')}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-hermes-success" />
        ) : (
          <Copy className="w-3.5 h-3.5 text-muted-foreground hover:text-hermes-cornsilk" />
        )}
      </button>
      <button
        onClick={handleRegenerate}
        className="p-1.5 rounded-md hover:bg-hermes-surface/80 active:scale-95 transition-colors"
        title={t('chat.regenerateBtn')}
      >
        <RefreshCw className="w-3.5 h-3.5 text-muted-foreground hover:text-hermes-cornsilk" />
      </button>
      <button
        onClick={() => {
          setThumbsUp(!thumbsUp)
          setThumbsDown(false)
        }}
        className={`p-1.5 rounded-md hover:bg-hermes-surface/80 active:scale-95 transition-colors ${thumbsUp ? 'bg-hermes-surface' : ''}`}
        title={t('chat.goodResponse')}
      >
        <ThumbsUp className={`w-3.5 h-3.5 ${thumbsUp ? 'text-hermes-gold' : 'text-muted-foreground hover:text-hermes-cornsilk'}`} />
      </button>
      <button
        onClick={() => {
          setThumbsDown(!thumbsDown)
          setThumbsUp(false)
        }}
        className={`p-1.5 rounded-md hover:bg-hermes-surface/80 active:scale-95 transition-colors ${thumbsDown ? 'bg-hermes-surface' : ''}`}
        title={t('chat.badResponse')}
      >
        <ThumbsDown className={`w-3.5 h-3.5 ${thumbsDown ? 'text-hermes-error' : 'text-muted-foreground hover:text-hermes-cornsilk'}`} />
      </button>
    </motion.div>
  )
}

function MessageContent({ content }: { content: string }) {
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === 'light'
  const codeBg = isLight ? '#f6f8fa' : '#161b22'
  const lineNumColor = isLight ? '#8b949e' : '#484f58'

  return (
    <ReactMarkdown
      components={{
        code({ className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '')
          const codeString = String(children).replace(/\n$/, '')
          const isInline = !match

          if (isInline) {
            return (
              <code
                className="bg-hermes-surface px-1.5 py-0.5 rounded text-hermes-teal text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            )
          }

          return (
            <div className="group relative my-3 rounded-lg overflow-hidden border border-hermes-border">
              {/* Gradient top border */}
              <div className="h-[2px] bg-gradient-to-r from-hermes-gold via-hermes-amber to-hermes-bronze" />
              <div className="flex items-center justify-between px-4 py-2 bg-hermes-surface/80 border-b border-hermes-border">
                <Badge variant="outline" className="text-xs font-mono border-hermes-gold/40 text-hermes-gold bg-hermes-gold/5 h-5">
                  {match[1]}
                </Badge>
                <CopyButton text={codeString} />
              </div>
              <SyntaxHighlighter
                style={oneDark}
                language={match[1]}
                PreTag="div"
                showLineNumbers
                customStyle={{
                  margin: 0,
                  borderRadius: 0,
                  background: codeBg,
                  fontSize: '13px',
                  padding: '16px',
                }}
                lineNumberStyle={{
                  minWidth: '3em',
                  paddingRight: '1em',
                  color: lineNumColor,
                  userSelect: 'none',
                }}
              >
                {codeString}
              </SyntaxHighlighter>
            </div>
          )
        },
        p({ children }) {
          return <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>
        },
        ul({ children }) {
          return <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>
        },
        ol({ children }) {
          return <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>
        },
        li({ children }) {
          return <li className="leading-relaxed">{children}</li>
        },
        h1({ children }) {
          return <h1 className="text-2xl font-bold text-hermes-gold mb-3 mt-4">{children}</h1>
        },
        h2({ children }) {
          return <h2 className="text-xl font-bold text-hermes-gold mb-2 mt-3">{children}</h2>
        },
        h3({ children }) {
          return <h3 className="text-lg font-semibold text-hermes-amber mb-2 mt-3">{children}</h3>
        },
        blockquote({ children }) {
          return <blockquote className="border-l-2 border-hermes-bronze pl-4 my-3 text-muted-foreground italic">{children}</blockquote>
        },
        a({ href, children }) {
          return <a href={href} className="text-hermes-teal hover:underline" target="_blank" rel="noopener noreferrer">{children}</a>
        },
        table({ children }) {
          return <table className="w-full border-collapse border border-hermes-border my-3">{children}</table>
        },
        th({ children }) {
          return <th className="border border-hermes-border px-3 py-2 bg-hermes-surface text-left text-sm font-semibold">{children}</th>
        },
        td({ children }) {
          return <td className="border border-hermes-border px-3 py-2 text-sm">{children}</td>
        },
      }}
    >
      {content}
    </ReactMarkdown>
  )
}

function HighlightedText({ text, query, isActive }: { text: string; query: string; isActive: boolean }) {
  if (!query) return <>{text}</>

  const parts: React.ReactNode[] = []
  const lowerText = text.toLowerCase()
  const lowerQuery = query.toLowerCase()
  let lastIndex = 0
  let index = lowerText.indexOf(lowerQuery)
  let key = 0

  while (index !== -1) {
    if (index > lastIndex) {
      parts.push(text.slice(lastIndex, index))
    }
    parts.push(
      <mark
        key={key++}
        className={`px-0.5 rounded-sm ${isActive ? 'bg-hermes-gold/50 text-hermes-cornsilk' : 'bg-yellow-500/30 text-hermes-cornsilk'}`}
      >
        {text.slice(index, index + query.length)}
      </mark>
    )
    lastIndex = index + query.length
    index = lowerText.indexOf(lowerQuery, lastIndex)
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return <>{parts}</>
}

function ChatMessage({ message, showActions = false, webSearchResults = {}, searchQuery = '', isCurrentMatch = false, isMatch = false }: { message: { id: string; role: string; content: string; timestamp: number; toolActivities?: { id: string; name: string; status: string; input?: string; output?: string; timestamp: number }[]; isStreaming?: boolean }; showActions?: boolean; webSearchResults?: Record<string, { query: string; results: SearchResult[]; isSearching: boolean }>; searchQuery?: string; isCurrentMatch?: boolean; isMatch?: boolean }) {
  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'
  const [hovered, setHovered] = useState(false)
  const mounted = useMounted()

  const msgClass = `relative flex gap-3 px-4 py-3 group transition-colors duration-200 ${isUser ? 'justify-end' : ''} ${isCurrentMatch ? 'bg-hermes-gold/10 ring-1 ring-hermes-gold/30 rounded-lg' : isMatch ? 'bg-hermes-gold/[0.03]' : hovered ? (isUser ? 'bg-hermes-teal/[0.03]' : 'bg-hermes-gold/[0.03]') : ''}`

  const inner = (
    <>
      {hovered && (
        <div className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-full ${isUser ? 'bg-hermes-teal' : 'bg-hermes-gold'}`} />
      )}
      {isAssistant && (
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-hermes-gold/20 to-hermes-bronze/20 border border-hermes-bronze/30 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Bot className="w-4 h-4 text-hermes-gold" />
        </div>
      )}
      <div className={`max-w-[80%] ${isUser ? 'order-first' : ''}`}>
        {isUser ? (
          <div className="bg-gradient-to-br from-hermes-surface to-hermes-surface/80 rounded-2xl rounded-tr-sm px-4 py-3 border border-hermes-border/50 shadow-sm shadow-black/10">
            <p className="text-hermes-cornsilk whitespace-pre-wrap text-sm leading-relaxed">
              {searchQuery ? <HighlightedText text={message.content} query={searchQuery} isActive={isCurrentMatch} /> : message.content}
            </p>
          </div>
        ) : (
          <div className={`border-l-2 border-l-hermes-gold/30 pl-3 ${hovered ? 'border-l-hermes-gold/60' : ''} transition-colors duration-200 ${message.isStreaming ? 'streaming-cursor' : ''}`}>
            <MessageContent content={message.content} />
          </div>
        )}
        {message.toolActivities && message.toolActivities.length > 0 && (
          <div className="mt-2">
            {message.toolActivities.map((activity) => (
              <ToolActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )}
        {isAssistant && webSearchResults[message.id] && (
          <WebSearchCard
            query={webSearchResults[message.id].query}
            results={webSearchResults[message.id].results}
            isSearching={webSearchResults[message.id].isSearching}
          />
        )}
        {mounted && isAssistant && !message.isStreaming && hovered && showActions && message.content && (
          <MessageActions content={message.content} messageId={message.id} />
        )}
        {mounted && (
          <span className="text-[11px] text-muted-foreground/70 mt-1 block" suppressHydrationWarning>
            {message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
          </span>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-lg bg-hermes-surface border border-hermes-border flex items-center justify-center flex-shrink-0 mt-0.5">
          <User className="w-4 h-4 text-hermes-cornsilk" />
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-hermes-border/30 to-transparent" />
    </>
  )

  return mounted ? (
    <motion.div
      data-message-id={message.id}
      initial={isUser ? { opacity: 0, x: 30 } : isAssistant ? { opacity: 0, x: -30 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24, mass: 0.8 }}
      className={msgClass}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {inner}
    </motion.div>
  ) : (
    <div data-message-id={message.id} className={msgClass} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {inner}
    </div>
  )
}

// @ Reference Popup component
function ReferencePopup({
  items,
  onSelect,
  onClose,
  position,
}: {
  items: ReferenceItem[]
  onSelect: (item: ReferenceItem) => void
  onClose: () => void
  position: { top: number; left: number }
}) {
  const popupRef = useRef<HTMLDivElement>(null)
  const { t } = useI18n()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  return (
    <motion.div
      ref={popupRef}
      initial={{ opacity: 0, y: 4, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className="fixed z-50 w-72 rounded-lg border border-hermes-border bg-hermes-surface shadow-xl overflow-hidden"
      style={{ top: position.top, left: position.left }}
    >
      <div className="px-3 py-2 border-b border-hermes-border bg-hermes-bg/50">
        <span className="text-xs font-medium text-muted-foreground">{t('chat.reference')}</span>
      </div>
      <div className="max-h-56 overflow-y-auto custom-scrollbar py-1">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-hermes-surface/80 transition-colors text-left"
            >
              <Icon className="w-4 h-4 text-hermes-teal flex-shrink-0" />
              <span className="text-sm text-hermes-cornsilk truncate flex-1">{item.name}</span>
              <Badge
                variant="outline"
                className="text-[10px] border-hermes-border text-muted-foreground flex-shrink-0"
              >
                {item.type}
              </Badge>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}

// Attachment chip component
function AttachmentChip({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-hermes-surface border border-hermes-border text-xs"
    >
      <FileText className="w-3 h-3 text-hermes-teal" />
      <span className="text-hermes-cornsilk max-w-[120px] truncate">{name}</span>
      <button
        onClick={onRemove}
        className="p-0.5 rounded-full hover:bg-hermes-border transition-colors"
      >
        <X className="w-3 h-3 text-muted-foreground hover:text-hermes-cornsilk" />
      </button>
    </motion.div>
  )
}

export function ChatPanel() {
  const {
    activeSessionId,
    messages,
    addMessage,
    updateMessage,
    clearMessages,
    isStreaming,
    setIsStreaming,
    selectedModel,
    setSelectedModel,
    voiceEnabled,
    toggleVoice,
    showPreviewRail,
    togglePreviewRail,
    sessions,
    addSession,
    settings,
  } = useAppStore()

  const { t } = useI18n()
  const models = useMemo(() => getModelsFromSettings(settings), [settings])
  const panelMounted = useMounted()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const chatAreaRef = useRef<HTMLDivElement>(null)

  // Load messages when session changes
  useEffect(() => {
    if (!activeSessionId) return

    let cancelled = false

    const loadMessages = async () => {
      const { messages: storeMessages } = useAppStore.getState()
      const existing = storeMessages[activeSessionId] || []

      // For web-created sessions, messages are already in localStorage via persist
      // Only fetch from DB for Hermes sessions (not session-* prefix)
      if (activeSessionId.startsWith('session-')) return

      try {
        const lastId = existing.length > 0 ? existing[existing.length - 1].id : null
        const res = await fetch(`/api/messages?sessionId=${encodeURIComponent(activeSessionId)}`)
        const data = await res.json()
        if (cancelled || !data?.messages) return

        const currentMessages = useAppStore.getState().messages[activeSessionId] || []
        if (data.messages.length > currentMessages.length) {
          const { clearMessages: clear, addMessage: addMsg } = useAppStore.getState()
          clear(activeSessionId)
          data.messages.forEach((m: any) => addMsg(activeSessionId, m))
        }
      } catch (e) {
        console.error('[ChatPanel] Failed to load messages:', e)
      }
    }

    loadMessages()
    const interval = setInterval(loadMessages, 3000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [activeSessionId])

  // Drag & drop state
  const [isDragOver, setIsDragOver] = useState(false)
  const [attachments, setAttachments] = useState<{ id: string; name: string }[]>([])

  // @ reference popup state
  const [showReferencePopup, setShowReferencePopup] = useState(false)

  // Web search state
  const [webSearchResults, setWebSearchResults] = useState<Record<string, { query: string; results: SearchResult[]; isSearching: boolean }>>({})
  const [referencePopupPosition, setReferencePopupPosition] = useState({ top: 0, left: 0 })
  const [referenceFilter, setReferenceFilter] = useState('')

  // Typing indicator state
  const [showTypingIndicator, setShowTypingIndicator] = useState(false)

  // Search state
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [matchIndex, setMatchIndex] = useState(0)

  const currentMessages = activeSessionId ? (messages[activeSessionId] || []) : []
  const currentSession = sessions.find((s) => s.id === activeSessionId)

  // Compute search matches
  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return []
    const query = searchQuery.toLowerCase()
    const matches: { messageId: string; count: number }[] = []

    for (const message of currentMessages) {
      const content = message.content.toLowerCase()
      let count = 0
      let index = content.indexOf(query)
      while (index !== -1) {
        count++
        index = content.indexOf(query, index + 1)
      }
      if (count > 0) {
        matches.push({ messageId: message.id, count })
      }
    }

    return matches
  }, [searchQuery, currentMessages])

  // Scroll to current match when navigating
  useEffect(() => {
    if (searchMatches.length === 0 || !searchQuery) return

    const currentMatch = searchMatches[matchIndex]
    if (!currentMatch) return

    const messageEl = chatAreaRef.current?.querySelector(`[data-message-id="${currentMatch.messageId}"]`)
    if (messageEl) {
      messageEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [matchIndex, searchMatches, searchQuery])

  // Reset match index when search query changes
  useEffect(() => {
    setMatchIndex(0)
  }, [searchQuery])

  const handleNextMatch = useCallback(() => {
    if (searchMatches.length === 0) return
    setMatchIndex((prev) => (prev + 1) % searchMatches.length)
  }, [searchMatches])

  const handlePrevMatch = useCallback(() => {
    if (searchMatches.length === 0) return
    setMatchIndex((prev) => (prev - 1 + searchMatches.length) % searchMatches.length)
  }, [searchMatches])

  const handleCloseSearch = useCallback(() => {
    setShowSearch(false)
    setSearchQuery('')
    setMatchIndex(0)
  }, [])

  // Send button animation state
  const [sendAnimating, setSendAnimating] = useState(false)
  const [shakeSend, setShakeSend] = useState(false)
  const [inputFocused, setInputFocused] = useState(false)

  // Persistent WebSocket connection (reused across messages in same session)
  const wsRef = useRef<WebSocket | null>(null)
  const wsSessionIdRef = useRef<string | null>(null)
  const hermesSessionIdRef = useRef<string | null>(null) // Hermes session ID for --resume
  const wsAssistantMsgIdRef = useRef<string | null>(null) // Current assistant message ID being streamed

  // Reset WebSocket connection when session changes
  useEffect(() => {
    if (wsRef.current && wsSessionIdRef.current !== activeSessionId) {
      wsRef.current.close()
      wsRef.current = null
      wsSessionIdRef.current = null
      hermesSessionIdRef.current = null
      wsAccumulatedRef.current = ''
    }
  }, [activeSessionId])

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [currentMessages, showTypingIndicator])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px'
    }
  }, [input])

  // Show typing indicator briefly when streaming starts
  useEffect(() => {
    if (isStreaming) {
      setShowTypingIndicator(true)
      const timer = setTimeout(() => setShowTypingIndicator(false), 1500)
      return () => clearTimeout(timer)
    } else {
      setShowTypingIndicator(false)
    }
  }, [isStreaming])

  // Drag & Drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      const newAttachments = files.map((file) => ({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: file.name,
      }))
      setAttachments((prev) => [...prev, ...newAttachments])
      toast.success(t('chat.fileAttached', { count: files.length, plural: files.length > 1 ? 's' : '' }))
    }
  }, [])

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id))
  }, [])

  // @ reference detection
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setInput(value)

    // Check if user just typed @
    const cursorPos = e.target.selectionStart
    const textBeforeCursor = value.slice(0, cursorPos)
    const atMatch = textBeforeCursor.match(/@(\w*)$/)

    if (atMatch) {
      setReferenceFilter(atMatch[1])
      setShowReferencePopup(true)

      // Calculate popup position relative to the textarea
      const textarea = textareaRef.current
      if (textarea) {
        const rect = textarea.getBoundingClientRect()
        setReferencePopupPosition({
          top: rect.top - 10,
          left: Math.min(rect.left + 20, window.innerWidth - 300),
        })
      }
    } else {
      setShowReferencePopup(false)
    }
  }, [])

  const handleReferenceSelect = useCallback((item: ReferenceItem) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const cursorPos = textarea.selectionStart
    const textBeforeCursor = input.slice(0, cursorPos)
    const atMatch = textBeforeCursor.match(/@(\w*)$/)

    if (atMatch) {
      const replaceStart = cursorPos - atMatch[0].length
      const newValue = input.slice(0, replaceStart) + `@${item.name} ` + input.slice(cursorPos)
      setInput(newValue)
      setShowReferencePopup(false)

      // Focus back on textarea
      setTimeout(() => {
        textarea.focus()
        const newPos = replaceStart + item.name.length + 2
        textarea.setSelectionRange(newPos, newPos)
      }, 0)
    }
  }, [input])

  // Simulated tool activity injection during streaming
  const injectSimulatedTool = useCallback((sessionId: string, messageId: string, currentToolCount: number) => {
    if (currentToolCount >= 2) return // Max 2 simulated tools per message
    const tool = SIMULATED_TOOLS[Math.floor(Math.random() * SIMULATED_TOOLS.length)]
    const runningActivity = {
      id: `tool-${Date.now()}`,
      name: tool.name,
      status: 'running' as const,
      input: tool.input,
      timestamp: Date.now(),
    }

    const currentMsg = messages[sessionId]?.find((m) => m.id === messageId)
    updateMessage(sessionId, messageId, {
      toolActivities: [...(currentMsg?.toolActivities || []), runningActivity],
    })

    // Complete the tool after a delay
    setTimeout(() => {
      const updatedMsg = messages[sessionId]?.find((m) => m.id === messageId)
      if (updatedMsg) {
        const updatedActivities = (updatedMsg.toolActivities || []).map((a) =>
          a.id === runningActivity.id ? { ...a, status: 'completed' as const, output: tool.output } : a
        )
        updateMessage(sessionId, messageId, { toolActivities: updatedActivities })
      }
    }, 2000 + Math.random() * 2000)
  }, [messages, updateMessage])

  // WebSocket message handler (defined before handleSend so it can be referenced)
  const wsAccumulatedRef = useRef('')
  const handleWsMessage = useCallback((data: any) => {
    if (!activeSessionId) return
    const assistantMsgId = wsAssistantMsgIdRef.current
    if (!assistantMsgId) return

    switch (data.type) {
      case 'stream':
        if (data.content) {
          wsAccumulatedRef.current += data.content
          updateMessage(activeSessionId, assistantMsgId, {
            content: wsAccumulatedRef.current,
            timestamp: Date.now(),
          })
        }
        break
      case 'message':
        updateMessage(activeSessionId, assistantMsgId, {
          content: data.content || wsAccumulatedRef.current,
          isStreaming: false,
          timestamp: Date.now(),
        })
        wsAccumulatedRef.current = ''
        break
      case 'thinking':
        // Could show/hide thinking indicator
        break
      case 'error':
        updateMessage(activeSessionId, assistantMsgId, {
          content: `[Error: ${data.message}]`,
          isStreaming: false,
        })
        wsAccumulatedRef.current = ''
        break
      case 'log':
        console.log('[Hermes]', data.content)
        break
      case 'session':
        // Hermes session ID captured from first response, store for resume
        if (data.hermesSessionId) {
          hermesSessionIdRef.current = data.hermesSessionId
          console.log('[Chat] Hermes session ID:', data.hermesSessionId)
        }
        break
    }
  }, [activeSessionId, updateMessage])

  const handleSend = useCallback(async () => {
    if (!input.trim() || isStreaming || !activeSessionId) return

    const trimmedInput = input.trim()

    // Check for /search command
    const searchMatch = trimmedInput.match(/^\/(?:search|s)\s+(.+)/i)
    if (searchMatch) {
      const searchQuery = searchMatch[1]
      const userMessage = {
        id: `msg-${Date.now()}`,
        role: 'user' as const,
        content: trimmedInput,
        timestamp: Date.now(),
      }
      addMessage(activeSessionId, userMessage)
      setInput('')

      // Create assistant message for search results
      const assistantMessageId = `msg-${Date.now() + 1}`
      const assistantMessage = {
        id: assistantMessageId,
        role: 'assistant' as const,
        content: `Searching the web for **"${searchQuery}"**...`,
        timestamp: Date.now(),
        isStreaming: false,
        toolActivities: [],
      }
      addMessage(activeSessionId, assistantMessage)

      // Trigger real web search
      handleWebSearch(searchQuery, assistantMessageId)
      return
    }

    const userMessage = {
      id: `msg-${Date.now()}`,
      role: 'user' as const,
      content: trimmedInput,
      timestamp: Date.now(),
    }

    addMessage(activeSessionId, userMessage)
    setInput('')
    setIsStreaming(true)

    const assistantMessageId = `msg-${Date.now() + 1}`
    const assistantMessage = {
      id: assistantMessageId,
      role: 'assistant' as const,
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
      toolActivities: [],
    }
    addMessage(activeSessionId, assistantMessage)
    wsAssistantMsgIdRef.current = assistantMessageId
    wsAccumulatedRef.current = ''

    // Connect to WebSocket bridge for real-time streaming
    // Reuse existing connection if still open and for same session
    let ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN || wsSessionIdRef.current !== activeSessionId) {
      // Close old connection if exists
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close()
      }
      const wsUrl = `ws://localhost:3210/chat?session=${encodeURIComponent(activeSessionId)}&model=${encodeURIComponent(selectedModel)}`
      ws = new WebSocket(wsUrl)
      wsRef.current = ws
      wsSessionIdRef.current = activeSessionId

      ws.onopen = () => {
        console.log('[Chat] WebSocket connected for session:', activeSessionId)
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          // Store hermes session ID from connected event for resume
          if (data.type === 'connected' && data.hermesSessionId) {
            hermesSessionIdRef.current = data.hermesSessionId
          }
          handleWsMessage(data)
        } catch {
          // skip non-JSON
        }
      }

      ws.onerror = (err) => {
        console.error('[Chat] WebSocket error:', err)
        updateMessage(activeSessionId, assistantMessageId, {
          content: t('chat.error'),
          isStreaming: false,
        })
        setIsStreaming(false)
      }

      ws.onclose = () => {
        // Save messages to Hermes DB on close
        const allMessages = useAppStore.getState().messages[activeSessionId] || []
        if (allMessages.length > 0) {
          fetch('/api/chat/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId: activeSessionId, messages: allMessages }),
          }).catch(() => {})
        }
        setIsStreaming(false)
        wsRef.current = null
        wsSessionIdRef.current = null
      }
    }

    // Wait for connection if not yet open
    const sendMessage = () => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'chat',
          text: trimmedInput,
          history: currentMessages,
          model: selectedModel,
          resumeSessionId: hermesSessionIdRef.current,
        }))
      }
    }

    if (ws.readyState === WebSocket.OPEN) {
      sendMessage()
    } else if (ws) {
      ws.addEventListener('open', sendMessage, { once: true })
    }
  }, [input, isStreaming, activeSessionId, selectedModel, currentMessages, addMessage, updateMessage, setIsStreaming, messages, injectSimulatedTool, handleWsMessage])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
    if (e.key === 'Escape') {
      setShowReferencePopup(false)
    }
  }

  const handleNewSession = () => {
    const newSession = {
      id: `session-${Date.now()}`,
      name: t('chat.newChat'),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
      model: selectedModel,
    }
    addSession(newSession)
  }

  // Real web search handler
  const handleWebSearch = useCallback(async (searchQuery: string, messageId: string) => {
    if (!activeSessionId) return

    setWebSearchResults((prev) => ({
      ...prev,
      [messageId]: { query: searchQuery, results: [], isSearching: true },
    }))

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, num: 5 }),
      })

      if (!response.ok) throw new Error('Search failed')

      const data = await response.json()
      setWebSearchResults((prev) => ({
        ...prev,
        [messageId]: { query: searchQuery, results: data.results || [], isSearching: false },
      }))

      // Also add a tool activity
      const searchActivity = {
        id: `tool-search-${Date.now()}`,
        name: 'web_search',
        status: 'completed' as const,
        input: `{"query": "${searchQuery}"}`,
        output: `Found ${data.totalResults || 0} results`,
        timestamp: Date.now(),
      }
      const currentMsg = messages[activeSessionId]?.find((m) => m.id === messageId)
      if (currentMsg) {
        updateMessage(activeSessionId, messageId, {
          toolActivities: [...(currentMsg.toolActivities || []), searchActivity],
        })
      }
    } catch (error) {
      console.error('Web search error:', error)
      setWebSearchResults((prev) => ({
        ...prev,
        [messageId]: { query: searchQuery, results: [], isSearching: false },
      }))
      toast.error(t('chat.searchFailed'))
    }
  }, [activeSessionId, messages, updateMessage, t])

  const handleExportChat = () => {
    if (!activeSessionId || currentMessages.length === 0) {
      toast.error(t('chat.noMessagesExport'))
      return
    }

    const session = sessions.find(s => s.id === activeSessionId)
    const markdown = `# ${session?.name || t('chat.chatExport')}\n\nExported: ${new Date().toLocaleString()}\nModel: ${selectedModel}\n\n---\n\n${currentMessages
      .map((m) => {
        const role = m.role === 'user' ? 'User' : m.role === 'assistant' ? 'Assistant' : 'System'
        const time = new Date(m.timestamp).toLocaleTimeString()
        return `### ${role} (${time})\n\n${m.content}\n`
      })
      .join('\n---\n\n')}`

    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hermes-chat-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(t('chat.exportedMd'))
  }

  const handleExportJSON = () => {
    if (!activeSessionId || currentMessages.length === 0) {
      toast.error(t('chat.noMessagesExport'))
      return
    }

    const data = {
      sessionId: activeSessionId,
      sessionName: sessions.find(s => s.id === activeSessionId)?.name,
      model: selectedModel,
      exportedAt: new Date().toISOString(),
      messages: currentMessages.map(m => ({
        role: m.role,
        content: m.content,
        timestamp: new Date(m.timestamp).toISOString(),
        toolActivities: m.toolActivities || [],
      })),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hermes-chat-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(t('chat.exportedJson'))
  }

  // Filtered reference items
  const filteredReferences = REFERENCE_ITEMS.filter((item) =>
    item.name.toLowerCase().includes(referenceFilter.toLowerCase())
  )

  return (
    <div
      className="flex h-full relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag & Drop overlay */}
      <AnimatePresence>
        {isDragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-hermes-bg/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="flex flex-col items-center gap-4 p-10 rounded-2xl border-2 border-dashed border-hermes-gold/50 bg-hermes-bg/50"
            >
              <div className="w-16 h-16 rounded-2xl bg-hermes-gold/10 flex items-center justify-center">
                <Upload className="w-8 h-8 text-hermes-gold" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-hermes-gold">{t('chat.dropFiles')}</p>
                <p className="text-sm text-muted-foreground mt-1">{t('chat.dropFilesDesc')}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* @ Reference popup */}
      <AnimatePresence>
        {showReferencePopup && filteredReferences.length > 0 && (
          <ReferencePopup
            items={filteredReferences}
            onSelect={handleReferenceSelect}
            onClose={() => setShowReferencePopup(false)}
            position={referencePopupPosition}
          />
        )}
      </AnimatePresence>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 h-12 border-b border-hermes-border bg-hermes-sidebar/50">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleNewSession}
              className="text-muted-foreground hover:text-hermes-gold"
            >
              <Plus className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium text-hermes-cornsilk truncate max-w-[200px]">
              {currentSession?.name || t('chat.newChat')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  <span className="text-xs hidden sm:inline">{selectedModel.split('-').slice(0, 3).join('-')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 bg-hermes-surface border-hermes-bronze/40 shadow-lg shadow-hermes-gold/5">
                {models.map((model) => (
                  <DropdownMenuItem
                    key={model.id}
                    onClick={() => setSelectedModel(model.id)}
                    className={`flex items-center justify-between ${selectedModel === model.id ? 'text-hermes-gold' : 'text-hermes-cornsilk'}`}
                  >
                    <div>
                      <div className="text-sm font-medium">{model.name}</div>
                      <div className="text-xs text-muted-foreground">{model.provider}</div>
                    </div>
                    {selectedModel === model.id && <Check className="w-4 h-4 text-hermes-gold" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold">
                    <AtSign className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">{t('chat.contextReference')}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">{t('chat.attachFile')}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold">
                  <Share className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-hermes-surface border-hermes-border">
                <DropdownMenuItem
                  onClick={() => handleExportChat()}
                  className="text-hermes-cornsilk focus:bg-hermes-gold/10 focus:text-hermes-gold gap-2"
                >
                  <FileText className="w-4 h-4 text-hermes-teal" />
                  <div>
                    <div className="text-sm">{t('chat.exportMarkdown')}</div>
                    <div className="text-[10px] text-muted-foreground">{t('chat.exportMarkdownDesc')}</div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleExportJSON()}
                  className="text-hermes-cornsilk focus:bg-hermes-gold/10 focus:text-hermes-gold gap-2"
                >
                  <Download className="w-4 h-4 text-hermes-amber" />
                  <div>
                    <div className="text-sm">{t('chat.exportJSON')}</div>
                    <div className="text-[10px] text-muted-foreground">{t('chat.exportJSONDesc')}</div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSearch(!showSearch)}
              title={t('chat.searchMessages')}
              className="hover:text-hermes-gold transition-all duration-200 cursor-pointer text-muted-foreground"
            >
              <Search className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={togglePreviewRail}
              title={t('chat.previewRail')}
              className={`hover:text-hermes-gold transition-all duration-200 cursor-pointer ${showPreviewRail ? 'text-hermes-gold' : 'text-muted-foreground'}`}
            >
              {showPreviewRail ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="overflow-hidden border-b border-hermes-border bg-hermes-sidebar/30"
            >
              <div className="flex items-center gap-2 px-4 py-2">
                <Search className="w-4 h-4 text-hermes-gold flex-shrink-0" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      if (e.shiftKey) {
                        handlePrevMatch()
                      } else {
                        handleNextMatch()
                      }
                    }
                    if (e.key === 'Escape') {
                      handleCloseSearch()
                    }
                  }}
                  placeholder={t('chat.searchInConversation')}
                  className="h-7 text-sm bg-hermes-bg border-hermes-border focus:border-hermes-gold/50 focus:ring-hermes-gold/20"
                  autoFocus
                />
                {searchQuery && (
                  <>
                    <span className="text-xs text-muted-foreground whitespace-nowrap min-w-[80px] text-center">
                      {searchMatches.length > 0 ? t('chat.ofMatch', { current: matchIndex + 1, total: searchMatches.length }) : t('chat.noMatches')}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-hermes-gold cursor-pointer transition-colors duration-200"
                      onClick={handlePrevMatch}
                      disabled={searchMatches.length === 0}
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-hermes-gold cursor-pointer transition-colors duration-200"
                      onClick={handleNextMatch}
                      disabled={searchMatches.length === 0}
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-hermes-cornsilk cursor-pointer transition-colors duration-200"
                  onClick={handleCloseSearch}
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages area */}
        <div ref={chatAreaRef} className="flex-1 overflow-y-auto custom-scrollbar">
          {currentMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 px-4 animate-fade-in-up">
              {/* Logo with glow pulse */}
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-hermes-gold/20 to-hermes-bronze/20 border border-hermes-bronze/30 flex items-center justify-center animate-glow-pulse">
                <Zap className="w-10 h-10 text-hermes-gold" />
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-hermes-gold mb-2">{t('welcome.title')}</h2>
                <p className="text-sm text-muted-foreground max-w-md">
                  {t('chat.startConversation')}
                </p>
              </div>

              {/* Suggestion chips grouped by category */}
              <div className="max-w-lg mt-4 space-y-3">
                {['chat.getStarted', 'chat.explore'].map((category) => (
                  <div key={category}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t(category)}</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {SUGGESTION_CHIPS.filter((s) => s.category === category).map((suggestion, index) => {
                        const Icon = suggestion.icon
                        return (
                          <motion.button
                            key={suggestion.label}
                            onClick={() => setInput(t(suggestion.label))}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05, duration: 0.3, ease: 'easeOut' }}
                            whileHover={{ scale: 1.04 }}
                            className="interactive-card flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-hermes-border text-xs text-muted-foreground hover:text-hermes-gold hover:border-hermes-bronze transition-all hover:bg-hermes-surface/30 cursor-pointer hover-lift hover:shadow-[0_0_8px_rgba(255,215,0,0.15)]"
                            style={{ animation: 'float 3s ease-in-out infinite', animationDelay: `${index * 0.3}s` }}
                          >
                            <Icon className="w-3 h-3" />
                            {t(suggestion.label)}
                          </motion.button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-4">
              {panelMounted ? currentMessages.map((message) => (
                <ChatMessage key={message.id} message={message} showActions webSearchResults={webSearchResults} searchQuery={showSearch ? searchQuery : ''} isCurrentMatch={showSearch && searchQuery ? searchMatches[matchIndex]?.messageId === message.id : false} isMatch={showSearch && searchQuery ? searchMatches.some(m => m.messageId === message.id) : false} />
              )) : (
                <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">Loading...</div>
              )}
              {/* Typing indicator */}
              {showTypingIndicator && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Gradient divider above input */}
        <div className="h-[1px] bg-gradient-to-r from-transparent via-hermes-gold/30 to-transparent" />

        {/* Input area */}
        <div className="px-4 py-3 bg-hermes-sidebar/50 relative">
          {/* Attachment chips */}
          <AnimatePresence>
            {attachments.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap gap-2 mb-2"
              >
                {attachments.map((att) => (
                  <AttachmentChip
                    key={att.id}
                    name={att.name}
                    onRemove={() => removeAttachment(att.id)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder={isStreaming ? "Hermes is typing..." : t('chat.inputPlaceholder')}
              rows={1}
              className="w-full resize-none rounded-xl bg-hermes-bg border border-hermes-border focus:border-hermes-bronze focus:ring-1 focus:ring-hermes-bronze/30 focus:shadow-[0_0_12px_rgba(255,215,0,0.12)] px-4 py-3 pr-12 pb-7 text-sm text-hermes-cornsilk placeholder:text-muted-foreground outline-none transition-colors"
            />
            {/* Character count indicator */}
            {input.length > 100 && (
              <span className="absolute bottom-2 right-3 text-[10px] text-muted-foreground/60 select-none">
                {input.length}/4000
              </span>
            )}
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold h-8 w-8 p-0">
                      <Paperclip className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">{t('chat.attachFile')}</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold h-8 w-8 p-0">
                      <AtSign className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">{t('chat.reference')}</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={toggleVoice}
                      className={`h-8 w-8 p-0 ${voiceEnabled ? 'text-hermes-gold' : 'text-muted-foreground hover:text-hermes-gold'}`}
                    >
                      {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">{t('sidebar.voice')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground hidden sm:inline">{selectedModel.split('-').slice(0, 3).join('-')}</span>
              <motion.div
                animate={sendAnimating ? { scale: [1, 0.85, 1.1, 1] } : {}}
                transition={{ duration: 0.3, type: 'spring', stiffness: 400, damping: 15 }}
                onAnimationComplete={() => setSendAnimating(false)}
              >
                <Button
                  onClick={() => {
                    if (!input.trim() && !isStreaming) {
                      setShakeSend(true)
                      setTimeout(() => setShakeSend(false), 400)
                      return
                    }
                    setSendAnimating(true)
                    handleSend()
                  }}
                  disabled={isStreaming}
                  size="sm"
                  className={`bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8 w-8 p-0 rounded-lg disabled:opacity-30 disabled:bg-hermes-gold/40 ${shakeSend ? 'animate-shake' : ''}`}
                >
                  {isStreaming ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <motion.div
                      animate={sendAnimating ? { rotate: 15 } : { rotate: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Send className="w-4 h-4" />
                    </motion.div>
                  )}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview rail */}
      <AnimatePresence>
        {showPreviewRail && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-l border-hermes-border bg-hermes-sidebar/50 overflow-hidden"
          >
            <div className="p-4 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-hermes-gold flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Preview
                </h3>
                <Button variant="ghost" size="sm" onClick={togglePreviewRail} className="text-muted-foreground hover:text-hermes-cornsilk h-6 w-6 p-0">
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar text-sm text-muted-foreground">
                <p className="text-xs">Rendered content and previews will appear here.</p>
                <div className="mt-4 p-3 rounded-lg border border-hermes-border bg-hermes-bg">
                  <p className="text-xs text-hermes-cornsilk">No preview available yet. Send a message to see rendered output.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

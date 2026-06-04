'use client'

import React, { useRef, useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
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
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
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

const MODELS = [
  { id: 'hermes-3-llama-3.1-70b', name: 'Hermes 3 Llama 3.1 70B', provider: 'Nous' },
  { id: 'hermes-3-llama-3.1-8b', name: 'Hermes 3 Llama 3.1 8B', provider: 'Nous' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
  { id: 'claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic' },
  { id: 'llama-3.1-405b', name: 'Llama 3.1 405B', provider: 'OpenRouter' },
]

function ToolActivityCard({ activity }: { activity: { id: string; name: string; status: string; input?: string; output?: string; timestamp: number } }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="ml-6 my-2 rounded-lg border border-hermes-border bg-hermes-bg/50 overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-hermes-surface/50 transition-colors"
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
                <span className="text-xs text-muted-foreground font-medium">Input</span>
                <pre className="text-xs text-hermes-cornsilk mt-1 whitespace-pre-wrap">{activity.input}</pre>
              </div>
            )}
            {activity.output && (
              <div className="px-3 py-2">
                <span className="text-xs text-muted-foreground font-medium">Output</span>
                <pre className="text-xs text-hermes-cornsilk mt-1 whitespace-pre-wrap">{activity.output}</pre>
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
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-hermes-surface"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-hermes-success" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
    </button>
  )
}

function MessageContent({ content }: { content: string }) {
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
              <div className="flex items-center justify-between px-4 py-2 bg-hermes-surface/80 border-b border-hermes-border">
                <span className="text-xs text-muted-foreground font-mono">{match[1]}</span>
                <CopyButton text={codeString} />
              </div>
              <SyntaxHighlighter
                style={oneDark}
                language={match[1]}
                PreTag="div"
                customStyle={{
                  margin: 0,
                  borderRadius: 0,
                  background: '#0d1117',
                  fontSize: '13px',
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

function ChatMessage({ message }: { message: { id: string; role: string; content: string; timestamp: number; toolActivities?: { id: string; name: string; status: string; input?: string; output?: string; timestamp: number }[]; isStreaming?: boolean } }) {
  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`flex gap-3 px-4 py-3 ${isUser ? 'justify-end' : ''}`}
    >
      {isAssistant && (
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-hermes-gold/20 to-hermes-bronze/20 border border-hermes-bronze/30 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Bot className="w-4 h-4 text-hermes-gold" />
        </div>
      )}
      <div className={`max-w-[80%] ${isUser ? 'order-first' : ''}`}>
        {isUser ? (
          <div className="bg-hermes-surface rounded-2xl rounded-tr-sm px-4 py-3 border border-hermes-border/50">
            <p className="text-hermes-cornsilk whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
          </div>
        ) : (
          <div className={`${message.isStreaming ? 'streaming-cursor' : ''}`}>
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
        <span className="text-[10px] text-muted-foreground mt-1 block">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-lg bg-hermes-surface border border-hermes-border flex items-center justify-center flex-shrink-0 mt-0.5">
          <User className="w-4 h-4 text-hermes-cornsilk" />
        </div>
      )}
    </motion.div>
  )
}

export function ChatPanel() {
  const {
    activeSessionId,
    messages,
    addMessage,
    updateMessage,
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
  } = useAppStore()

  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const currentMessages = activeSessionId ? (messages[activeSessionId] || []) : []
  const currentSession = sessions.find((s) => s.id === activeSessionId)

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [currentMessages])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px'
    }
  }, [input])

  const handleSend = useCallback(async () => {
    if (!input.trim() || isStreaming || !activeSessionId) return

    const userMessage = {
      id: `msg-${Date.now()}`,
      role: 'user' as const,
      content: input.trim(),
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

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...currentMessages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          model: selectedModel,
        }),
      })

      if (!response.ok) throw new Error('Chat request failed')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') continue

              try {
                const parsed = JSON.parse(data)
                if (parsed.content) {
                  accumulated += parsed.content
                  updateMessage(activeSessionId, assistantMessageId, {
                    content: accumulated,
                  })
                }
                if (parsed.toolActivity) {
                  const currentMsg = messages[activeSessionId]?.find((m) => m.id === assistantMessageId)
                  updateMessage(activeSessionId, assistantMessageId, {
                    toolActivities: [...(currentMsg?.toolActivities || []), parsed.toolActivity],
                  })
                }
              } catch {
                // skip non-JSON lines
              }
            }
          }
        }
      }

      updateMessage(activeSessionId, assistantMessageId, {
        isStreaming: false,
      })
    } catch (error) {
      console.error('Chat error:', error)
      updateMessage(activeSessionId, assistantMessageId, {
        content: 'Sorry, I encountered an error. Please check your API configuration in Settings and try again.',
        isStreaming: false,
      })
    } finally {
      setIsStreaming(false)
    }
  }, [input, isStreaming, activeSessionId, selectedModel, currentMessages, addMessage, updateMessage, setIsStreaming, messages])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleNewSession = () => {
    const newSession = {
      id: `session-${Date.now()}`,
      name: 'New Chat',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
      model: selectedModel,
    }
    addSession(newSession)
  }

  return (
    <div className="flex h-full">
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
              {currentSession?.name || 'New Chat'}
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
              <DropdownMenuContent align="end" className="w-64 bg-hermes-surface border-hermes-border">
                {MODELS.map((model) => (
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
                <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">Context Reference</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">Attach File</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={togglePreviewRail}
                    className={`hover:text-hermes-gold ${showPreviewRail ? 'text-hermes-gold' : 'text-muted-foreground'}`}
                  >
                    {showPreviewRail ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">Preview Rail</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {currentMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 px-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-hermes-gold/20 to-hermes-bronze/20 border border-hermes-bronze/30 flex items-center justify-center">
                <Zap className="w-8 h-8 text-hermes-gold" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-bold text-hermes-gold mb-2">Welcome to Hermes</h2>
                <p className="text-sm text-muted-foreground max-w-md">
                  Your AI agent workspace. Start a conversation, use tools, or manage your agents — all in one place.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg mt-4">
                {['Write a Python script', 'Search the web for AI news', 'Analyze my project files', 'Create a cron job'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="px-3 py-1.5 rounded-full border border-hermes-border text-xs text-muted-foreground hover:text-hermes-gold hover:border-hermes-bronze transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-4">
              {currentMessages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Bronze divider */}
        <div className="h-px bg-hermes-bronze/40" />

        {/* Input area */}
        <div className="px-4 py-3 bg-hermes-sidebar/30">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Hermes..."
              rows={1}
              className="w-full resize-none rounded-xl bg-hermes-bg border border-hermes-border focus:border-hermes-bronze focus:ring-1 focus:ring-hermes-bronze/30 px-4 py-3 pr-12 text-sm text-hermes-cornsilk placeholder:text-muted-foreground outline-none transition-colors"
            />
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
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">Attach</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold h-8 w-8 p-0">
                      <AtSign className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">Reference</TooltipContent>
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
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">Voice</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground hidden sm:inline">{selectedModel.split('-').slice(0, 3).join('-')}</span>
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isStreaming}
                size="sm"
                className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8 w-8 p-0 rounded-lg disabled:opacity-50"
              >
                {isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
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

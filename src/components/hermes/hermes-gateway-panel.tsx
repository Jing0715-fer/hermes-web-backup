// @ts-nocheck
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Radio,
  Wifi,
  WifiOff,
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Copy,
  RefreshCw,
  Zap,
  Activity,
  Clock,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Unplug,
  Link2,
  Eye,
  Trash2,
  ArrowRight,
  Globe,
  Timer,
  User,
  Bot,
  Hash,
  Filter,
  Pause,
  Play,
} from 'lucide-react'
import { useAppStore, type ConversationSummary } from '@/lib/store'
import { useI18n } from '@/lib/i18n'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatDistanceToNow } from 'date-fns'

// Scan result per port
interface ScanResult {
  port: number
  url: string
  reachable: boolean
  latency?: number
  error?: string
}

// Connection log entry
interface LogEntry {
  id: string
  timestamp: number
  event: string
  type: 'info' | 'success' | 'warning' | 'error'
  details?: string
}

// Expanded conversation message
interface ConversationMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
}

// Expanded conversation detail
interface ConversationDetail {
  id: string
  title: string
  model: string
  messages: ConversationMessage[]
  createdAt: number
  updatedAt: number
}

// Ports to scan
const SCAN_PORTS = [8080, 3001, 4000, 5000]

// Demo conversation messages for detailed view
const DEMO_MESSAGES: Record<string, ConversationMessage[]> = {
  'gw-1': [
    { id: 'm1', role: 'user', content: 'Show me the current gateway configuration', timestamp: Date.now() - 7200000 },
    { id: 'm2', role: 'assistant', content: 'The gateway is currently configured with:\n- **Host**: 0.0.0.0\n- **Port**: 8080\n- **Protocol**: WebSocket\n- **Max Connections**: 100\n- **Timeout**: 30s\n\nAll services are running normally.', timestamp: Date.now() - 7180000 },
    { id: 'm3', role: 'user', content: 'Update the max connections to 200', timestamp: Date.now() - 7100000 },
    { id: 'm4', role: 'assistant', content: 'Gateway configuration updated successfully. Max connections changed from 100 to 200. The change takes effect immediately.', timestamp: Date.now() - 7080000 },
  ],
  'gw-2': [
    { id: 'm5', role: 'user', content: 'Run API integration tests for all endpoints', timestamp: Date.now() - 14400000 },
    { id: 'm6', role: 'assistant', content: 'Running integration tests...\n\n✅ GET /api/health — 200 OK (12ms)\n✅ POST /api/chat — 200 OK (145ms)\n✅ GET /api/models — 200 OK (8ms)\n✅ POST /api/search — 200 OK (234ms)\n✅ GET /api/sessions — 200 OK (15ms)\n\nAll 5 endpoints responding normally. Average latency: 83ms', timestamp: Date.now() - 14380000 },
  ],
  'gw-3': [
    { id: 'm7', role: 'system', content: 'Agent orchestration pipeline started', timestamp: Date.now() - 21600000 },
    { id: 'm8', role: 'assistant', content: 'Delegating tasks to 3 agents:\n\n1. **Code Assistant** → Review PR #42 (In Progress)\n2. **Data Analyst** → Process monthly report (Queued)\n3. **Web Researcher** → Market analysis (Queued)\n\nEstimated completion: 15 minutes', timestamp: Date.now() - 21550000 },
    { id: 'm9', role: 'assistant', content: 'All agent tasks completed successfully.\n- Code Assistant: ✅ Review submitted\n- Data Analyst: ✅ Report generated\n- Web Researcher: ✅ Analysis complete', timestamp: Date.now() - 21000000 },
  ],
  'gw-4': [
    { id: 'm10', role: 'user', content: 'Synchronize the memory index', timestamp: Date.now() - 28800000 },
    { id: 'm11', role: 'assistant', content: 'Starting memory index synchronization...\n\n- Scanning 1,247 entries...\n- Updating 34 stale indices...\n- Resolving 2 conflicts...\n\nMemory index fully synchronized. Total entries: 1,247 | Active: 1,198 | Archived: 49', timestamp: Date.now() - 28750000 },
  ],
  'gw-5': [
    { id: 'm12', role: 'system', content: 'Scheduled health check triggered', timestamp: Date.now() - 36000000 },
    { id: 'm13', role: 'assistant', content: 'Cron job health check results:\n\n🟢 Daily Backup — Running (Last: 2h ago)\n🟢 Memory Sync — Running (Last: 30m ago)\n🟢 Agent Monitor — Running (Last: 5m ago)\n🟢 API Test — Running (Last: 1h ago)\n🟢 Log Rotate — Running (Last: 6h ago)\n🟢 Cache Clean — Running (Last: 12h ago)\n\n6/6 scheduled tasks running normally.', timestamp: Date.now() - 35950000 },
  ],
}

export function HermesGatewayPanel() {
  const { t } = useI18n()
  const { gatewayStatus, setGatewayStatus, updateGatewayConversations } = useAppStore()

  // Local state
  const [manualUrl, setManualUrl] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [scanResults, setScanResults] = useState<ScanResult[]>([])
  const [foundGateway, setFoundGateway] = useState<ScanResult | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [connectionLog, setConnectionLog] = useState<LogEntry[]>([])
  const [logExpanded, setLogExpanded] = useState(false)
  const [conversationsExpanded, setConversationsExpanded] = useState(true)
  const [selectedConversation, setSelectedConversation] = useState<ConversationDetail | null>(null)
  const [conversationSearch, setConversationSearch] = useState('')
  const [autoScanEnabled, setAutoScanEnabled] = useState(true)
  const [autoConnectEnabled, setAutoConnectEnabled] = useState(true)
  const [isPolling, setIsPolling] = useState(false)
  const [pollingInterval, setPollingInterval] = useState(30) // seconds
  const logEndRef = useRef<HTMLDivElement>(null)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const hasAutoScanned = useRef(false)

  // Auto-scroll log to bottom
  useEffect(() => {
    if (logExpanded && logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [connectionLog, logExpanded])

  // Add a log entry
  const addLog = useCallback(
    (event: string, type: LogEntry['type'], details?: string) => {
      setConnectionLog((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          event,
          type,
          details,
        },
      ])
    },
    []
  )

  // Scan for gateways
  const handleScan = useCallback(async () => {
    setIsScanning(true)
    setScanProgress(0)
    setScanResults([])
    setFoundGateway(null)
    addLog('Starting gateway scan...', 'info', `Scanning ports: ${SCAN_PORTS.join(', ')}`)

    const results: ScanResult[] = []

    for (let i = 0; i < SCAN_PORTS.length; i++) {
      const port = SCAN_PORTS[i]
      const url = `http://localhost:${port}`

      // Small delay for visual feedback
      await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 200))

      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 2000)

        const start = Date.now()
        const response = await fetch(url, {
          method: 'GET',
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        })
        clearTimeout(timeoutId)
        const latency = Date.now() - start

        const result: ScanResult = {
          port,
          url,
          reachable: response.ok,
          latency,
        }
        results.push(result)

        if (response.ok) {
          addLog(`Port ${port} — reachable (${latency}ms)`, 'success')
        } else {
          result.error = `HTTP ${response.status}`
          addLog(`Port ${port} — HTTP ${response.status}`, 'warning')
        }
      } catch {
        const result: ScanResult = {
          port,
          url,
          reachable: false,
          error: 'Connection refused',
        }
        results.push(result)
        addLog(`Port ${port} — no response`, 'error')
      }

      setScanResults([...results])
      setScanProgress(Math.round(((i + 1) / SCAN_PORTS.length) * 100))
    }

    // Check scan results from API
    try {
      const res = await fetch('/api/hermes-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'scan' }),
      })
      const data = await res.json()
      if (data.foundGateway) {
        setFoundGateway(data.foundGateway)
        addLog(
          `Gateway detected at ${data.foundGateway.url}`,
          'success',
          `Port ${data.foundGateway.port}, latency ${data.foundGateway.latency}ms`
        )
      } else {
        const reachable = results.filter((r) => r.reachable)
        if (reachable.length > 0) {
          setFoundGateway(reachable[0])
          addLog(`Found reachable service at ${reachable[0].url}`, 'success')
        } else {
          addLog('No Hermes gateway detected on common ports', 'warning')
        }
      }
    } catch {
      const reachable = results.filter((r) => r.reachable)
      if (reachable.length > 0) {
        setFoundGateway(reachable[0])
        addLog(`Found reachable service at ${reachable[0].url}`, 'success')
      } else {
        addLog('No gateway detected on scanned ports', 'warning')
      }
    }

    setIsScanning(false)
    addLog('Scan complete', 'info')
    return results
  }, [addLog])

  // Connect to gateway
  const handleConnect = useCallback(
    async (url?: string) => {
      const connectUrl = url || manualUrl || 'http://localhost:8080'
      setIsConnecting(true)
      addLog(`Connecting to ${connectUrl}...`, 'info')

      try {
        const res = await fetch('/api/hermes-gateway', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'connect', url: connectUrl }),
        })
        const data = await res.json()

        if (data.success) {
          setGatewayStatus({
            connected: true,
            url: connectUrl,
            conversations: data.conversations || [],
          })
          addLog(`Connected to ${connectUrl}`, 'success', `${data.conversations?.length || 0} conversations loaded`)
        } else {
          addLog(`Connection failed: ${data.error || 'Unknown error'}`, 'error')
        }
      } catch (err) {
        addLog(
          'Connection error',
          'error',
          err instanceof Error ? err.message : 'Network error'
        )
      }

      setIsConnecting(false)
    },
    [manualUrl, setGatewayStatus, addLog]
  )

  // Disconnect from gateway
  const handleDisconnect = useCallback(async () => {
    setIsDisconnecting(true)
    addLog('Disconnecting from gateway...', 'info')

    // Stop polling
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
      setIsPolling(false)
    }

    try {
      await fetch('/api/hermes-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'disconnect' }),
      })
    } catch {
      // Continue even if API call fails
    }

    setGatewayStatus({
      connected: false,
      url: null,
      conversations: [],
    })
    setSelectedConversation(null)
    addLog('Disconnected from gateway', 'info')
    setIsDisconnecting(false)
  }, [setGatewayStatus, addLog])

  // Refresh conversations
  const handleRefresh = useCallback(async () => {
    if (!gatewayStatus.connected) return
    addLog('Refreshing conversations...', 'info')
    try {
      const res = await fetch('/api/hermes-gateway')
      const data = await res.json()
      if (data.conversations) {
        updateGatewayConversations(data.conversations)
        addLog(`Refreshed: ${data.conversations.length} conversations`, 'success')
      }
    } catch {
      addLog('Failed to refresh conversations', 'error')
    }
  }, [gatewayStatus.connected, updateGatewayConversations, addLog])

  // Start/stop polling
  const togglePolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
      setIsPolling(false)
      addLog('Stopped background polling', 'info')
    } else {
      setIsPolling(true)
      addLog(`Started background polling (every ${pollingInterval}s)`, 'info')
      pollingRef.current = setInterval(() => {
        handleRefresh()
      }, pollingInterval * 1000)
    }
  }, [pollingInterval, handleRefresh, addLog])

  // ─── Auto-scan on mount ───
  useEffect(() => {
    if (hasAutoScanned.current) return
    hasAutoScanned.current = true

    if (autoScanEnabled && !gatewayStatus.connected) {
      // Small delay to let the panel render first, then auto-scan
      const timer = setTimeout(async () => {
        addLog('Auto-scanning for gateway on mount...', 'info')
        const results = await handleScan()
        // Auto-connect if gateway found and auto-connect enabled
        if (autoConnectEnabled) {
          const reachable = results?.filter((r) => r.reachable)
          if (reachable && reachable.length > 0) {
            addLog('Auto-connecting to detected gateway...', 'info')
            await handleConnect(reachable[0].url)
          }
        }
      }, 800)
      return () => clearTimeout(timer)
    }
  }, []) // intentionally omit deps — run once on mount

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current)
      }
    }
  }, [])

  // Start polling when connected
  useEffect(() => {
    if (gatewayStatus.connected && !pollingRef.current && autoScanEnabled) {
      // Use setTimeout to avoid synchronous setState in effect
      const timer = setTimeout(() => {
        setIsPolling(true)
        pollingRef.current = setInterval(() => {
          handleRefresh()
        }, pollingInterval * 1000)
      }, 0)
      return () => clearTimeout(timer)
    }
    if (!gatewayStatus.connected && pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
      // Use setTimeout to avoid synchronous setState in effect
      const timer = setTimeout(() => setIsPolling(false), 0)
      return () => clearTimeout(timer)
    }
  }, [gatewayStatus.connected, pollingInterval, handleRefresh, autoScanEnabled])

  // View conversation detail
  const viewConversation = useCallback((conv: ConversationSummary) => {
    const messages = DEMO_MESSAGES[conv.id] || [
      { id: `${conv.id}-0`, role: 'user' as const, content: 'Hello, can you help me?', timestamp: conv.timestamp - 60000 },
      { id: `${conv.id}-1`, role: 'assistant' as const, content: conv.lastMessage, timestamp: conv.timestamp },
    ]
    setSelectedConversation({
      id: conv.id,
      title: conv.title,
      model: conv.model,
      messages,
      createdAt: conv.timestamp - 3600000,
      updatedAt: conv.timestamp,
    })
  }, [])

  // Copy URL to clipboard
  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).catch(() => {})
  }, [])

  // Filter conversations by search
  const filteredConversations = gatewayStatus.conversations.filter((conv) => {
    if (!conversationSearch) return true
    const q = conversationSearch.toLowerCase()
    return (
      conv.title.toLowerCase().includes(q) ||
      conv.lastMessage.toLowerCase().includes(q) ||
      conv.model.toLowerCase().includes(q)
    )
  })

  // Log entry icon/color by type
  const logTypeConfig = {
    info: { icon: Activity, color: 'text-hermes-teal', bg: 'bg-hermes-teal/10' },
    success: { icon: CheckCircle2, color: 'text-hermes-success', bg: 'bg-hermes-success/10' },
    warning: { icon: AlertTriangle, color: 'text-hermes-warning', bg: 'bg-hermes-warning/10' },
    error: { icon: XCircle, color: 'text-hermes-error', bg: 'bg-hermes-error/10' },
  }

  return (
    <div className="h-full flex flex-col bg-hermes-bg overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-4 pt-4 pb-3 border-b border-hermes-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-hermes-gold to-hermes-bronze flex items-center justify-center">
              <Radio className="w-4 h-4 text-hermes-bg" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-hermes-cornsilk">Hermes Gateway</h2>
              <p className="text-[10px] text-muted-foreground">Auto-detect & connect</p>
            </div>
          </div>
          {/* Connection status badge */}
          <div className="flex items-center gap-2">
            {gatewayStatus.connected && isPolling && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1 text-[9px] text-hermes-teal">
                      <Timer className="w-3 h-3 animate-pulse" />
                      {pollingInterval}s
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
                    Polling every {pollingInterval} seconds
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {gatewayStatus.connected ? (
              <Badge className="bg-hermes-success/15 text-hermes-success border border-hermes-success/30 gap-1.5 text-[10px] px-2.5 py-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hermes-success opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-hermes-success" />
                </span>
                Connected
              </Badge>
            ) : (
              <Badge className="bg-hermes-border/50 text-muted-foreground border border-hermes-border gap-1.5 text-[10px] px-2.5 py-1">
                <WifiOff className="w-2.5 h-2.5" />
                Disconnected
              </Badge>
            )}
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-hermes-surface/80 border border-hermes-border px-3 py-2 text-center">
            <div className="text-[10px] text-muted-foreground mb-0.5">Status</div>
            <div className={`text-xs font-bold ${gatewayStatus.connected ? 'text-hermes-success' : 'text-muted-foreground'}`}>
              {gatewayStatus.connected ? 'Online' : 'Offline'}
            </div>
          </div>
          <div className="rounded-lg bg-hermes-surface/80 border border-hermes-border px-3 py-2 text-center">
            <div className="text-[10px] text-muted-foreground mb-0.5">Conversations</div>
            <div className="text-xs font-bold text-hermes-gold">{gatewayStatus.conversations.length}</div>
          </div>
          <div className="rounded-lg bg-hermes-surface/80 border border-hermes-border px-3 py-2 text-center">
            <div className="text-[10px] text-muted-foreground mb-0.5">Port</div>
            <div className="text-xs font-bold text-hermes-teal">
              {gatewayStatus.url ? new URL(gatewayStatus.url).port : '—'}
            </div>
          </div>
        </div>

        {/* Auto-detect settings (disconnected) */}
        {!gatewayStatus.connected && (
          <div className="flex items-center gap-3 mt-2.5">
            <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={autoScanEnabled}
                onChange={(e) => setAutoScanEnabled(e.target.checked)}
                className="rounded border-hermes-border accent-hermes-gold"
              />
              Auto-scan
            </label>
            <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={autoConnectEnabled}
                onChange={(e) => setAutoConnectEnabled(e.target.checked)}
                className="rounded border-hermes-border accent-hermes-gold"
              />
              Auto-connect
            </label>
          </div>
        )}

        {/* Polling controls (connected) */}
        {gatewayStatus.connected && (
          <div className="flex items-center gap-2 mt-2.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={togglePolling}
              className="h-6 text-[10px] px-2 gap-1 text-muted-foreground hover:text-hermes-gold cursor-pointer"
            >
              {isPolling ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {isPolling ? 'Pause polling' : 'Resume polling'}
            </Button>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span>Interval:</span>
              {[15, 30, 60].map((sec) => (
                <button
                  key={sec}
                  onClick={() => {
                    setPollingInterval(sec)
                    if (pollingRef.current) {
                      clearInterval(pollingRef.current)
                      pollingRef.current = setInterval(() => handleRefresh(), sec * 1000)
                    }
                  }}
                  className={`px-1.5 py-0.5 rounded text-[9px] transition-colors cursor-pointer ${
                    pollingInterval === sec
                      ? 'bg-hermes-gold/15 text-hermes-gold border border-hermes-gold/30'
                      : 'bg-hermes-surface/50 text-muted-foreground border border-hermes-border hover:border-hermes-gold/30'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-3 space-y-3">
        {/* Conversation detail view */}
        {selectedConversation ? (
          <ConversationDetailView
            conversation={selectedConversation}
            onBack={() => setSelectedConversation(null)}
            onCopy={copyToClipboard}
          />
        ) : (
          <>
            {/* Connected state: show disconnect + info */}
            {gatewayStatus.connected && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-hermes-success/30 bg-hermes-success/5 p-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-hermes-success" />
                    <span className="text-xs font-medium text-hermes-cornsilk">Gateway Connected</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleRefresh}
                            className="h-6 w-6 p-0 text-muted-foreground hover:text-hermes-gold cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
                          Refresh conversations
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(gatewayStatus.url || '')}
                            className="h-6 w-6 p-0 text-muted-foreground hover:text-hermes-gold cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border text-xs">
                          Copy URL
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mb-2 font-mono bg-hermes-bg/60 rounded px-2 py-1.5 break-all">
                  {gatewayStatus.url}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDisconnect}
                  disabled={isDisconnecting}
                  className="w-full h-8 text-hermes-error hover:bg-hermes-error/10 hover:text-hermes-error border border-hermes-error/30 gap-1.5 text-xs cursor-pointer transition-all duration-200"
                >
                  {isDisconnecting ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Unplug className="w-3 h-3" />
                  )}
                  {isDisconnecting ? 'Disconnecting...' : 'Disconnect'}
                </Button>
              </motion.div>
            )}

            {/* Disconnected state: show scan + connect controls */}
            {!gatewayStatus.connected && (
              <>
                {/* Scan for Gateway */}
                <div className="rounded-lg border border-hermes-border bg-hermes-surface/50 p-3 hover-lift hover-glow transition-all duration-200">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <Search className="w-3.5 h-3.5 text-hermes-gold" />
                      <span className="text-xs font-medium text-hermes-cornsilk">Auto-Detect Gateway</span>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleScan}
                      disabled={isScanning}
                      className="h-7 text-[10px] px-3 gap-1.5 bg-hermes-gold text-hermes-bg hover:bg-hermes-gold/90 shadow-md shadow-hermes-gold/20 cursor-pointer transition-all duration-200"
                    >
                      {isScanning ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Scanning...
                        </>
                      ) : (
                        <>
                          <Radio className="w-3 h-3" />
                          Scan for Gateway
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-[10px] text-muted-foreground mb-2">
                    Scans common ports: {SCAN_PORTS.map((p) => `:${p}`).join(', ')}
                  </p>

                  {/* Scanning progress */}
                  <AnimatePresence>
                    {isScanning && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-2"
                      >
                        <Progress value={scanProgress} className="h-1.5 mb-1.5" />
                        <div className="text-[10px] text-muted-foreground text-center">
                          Scanning... {scanProgress}%
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Scan results */}
                  {scanResults.length > 0 && !isScanning && (
                    <div className="space-y-1.5 mt-2">
                      {scanResults.map((result) => (
                        <div
                          key={result.port}
                          className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs border transition-all duration-200 ${
                            result.reachable
                              ? 'bg-hermes-success/5 border-hermes-success/30 text-hermes-success'
                              : 'bg-hermes-bg/40 border-hermes-border text-muted-foreground'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {result.reachable ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3 opacity-40" />
                            )}
                            <span className="font-mono">localhost:{result.port}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {result.reachable && result.latency && (
                              <span className="text-[10px] opacity-70">{result.latency}ms</span>
                            )}
                            {result.reachable && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleConnect(result.url)}
                                disabled={isConnecting}
                                className="h-5 text-[9px] px-1.5 text-hermes-gold hover:text-hermes-gold hover:bg-hermes-gold/10 gap-1 cursor-pointer"
                              >
                                <Link2 className="w-2.5 h-2.5" />
                                Connect
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Found gateway banner */}
                  {foundGateway && !isScanning && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 rounded-md border border-hermes-gold/30 bg-hermes-gold/5 p-2.5 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-hermes-gold" />
                        <div>
                          <div className="text-[11px] font-medium text-hermes-gold">Gateway Detected</div>
                          <div className="text-[10px] text-muted-foreground font-mono">{foundGateway.url}</div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleConnect(foundGateway.url)}
                        disabled={isConnecting}
                        className="h-6 text-[10px] px-2.5 bg-hermes-gold text-hermes-bg hover:bg-hermes-gold/90 gap-1 cursor-pointer"
                      >
                        {isConnecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wifi className="w-3 h-3" />}
                        Connect
                      </Button>
                    </motion.div>
                  )}

                  {/* No gateway found */}
                  {scanResults.length > 0 && !foundGateway && !isScanning && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 rounded-md border border-hermes-warning/30 bg-hermes-warning/5 p-2.5"
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-hermes-warning flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-[11px] font-medium text-hermes-warning">No Gateway Detected</div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">
                            Make sure the Hermes gateway is running. You can also connect manually using the URL input below.
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Manual URL input */}
                <div className="rounded-lg border border-hermes-border bg-hermes-surface/50 p-3 hover-lift hover-glow transition-all duration-200">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Link2 className="w-3.5 h-3.5 text-hermes-teal" />
                    <span className="text-xs font-medium text-hermes-cornsilk">Manual Connection</span>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={manualUrl}
                      onChange={(e) => setManualUrl(e.target.value)}
                      placeholder="http://localhost:8080"
                      className="h-8 text-xs font-mono bg-hermes-bg/60 border-hermes-border placeholder:text-gray-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && manualUrl.trim()) {
                          handleConnect(manualUrl.trim())
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      onClick={() => handleConnect()}
                      disabled={isConnecting || !manualUrl.trim()}
                      className="h-8 text-[10px] px-3 gap-1.5 bg-hermes-teal text-hermes-bg hover:bg-hermes-teal/90 cursor-pointer transition-all duration-200 disabled:opacity-40"
                    >
                      {isConnecting ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Wifi className="w-3 h-3" />
                      )}
                      Connect
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* Conversation History (when connected) */}
            {gatewayStatus.connected && gatewayStatus.conversations.length > 0 && (
              <div className="rounded-lg border border-hermes-border bg-hermes-surface/50 overflow-hidden">
                <button
                  onClick={() => setConversationsExpanded(!conversationsExpanded)}
                  className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-hermes-surface/80 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-hermes-gold" />
                    <span className="text-xs font-medium text-hermes-cornsilk">Conversation History</span>
                    <Badge className="bg-hermes-gold/10 text-hermes-gold border border-hermes-gold/30 text-[9px] px-1.5 py-0">
                      {gatewayStatus.conversations.length}
                    </Badge>
                  </div>
                  {conversationsExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                </button>

                <AnimatePresence>
                  {conversationsExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      {/* Search conversations */}
                      {gatewayStatus.conversations.length > 3 && (
                        <div className="px-2 pb-2">
                          <div className="relative">
                            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                            <Input
                              value={conversationSearch}
                              onChange={(e) => setConversationSearch(e.target.value)}
                              placeholder="Search conversations..."
                              className="h-7 text-[10px] pl-7 pr-7 bg-hermes-bg/60 border-hermes-border placeholder:text-gray-500"
                            />
                            {conversationSearch && (
                              <button
                                onClick={() => setConversationSearch('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-gold cursor-pointer"
                              >
                                <XCircle className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="max-h-72 overflow-y-auto custom-scrollbar px-2 pb-2 space-y-1">
                        {filteredConversations.length === 0 ? (
                          <div className="py-4 text-center">
                            <Filter className="w-5 h-5 text-muted-foreground mx-auto mb-1 opacity-40" />
                            <div className="text-[10px] text-muted-foreground">No matching conversations</div>
                            <button
                              onClick={() => setConversationSearch('')}
                              className="text-[10px] text-hermes-gold hover:underline cursor-pointer mt-1"
                            >
                              Clear search
                            </button>
                          </div>
                        ) : (
                          filteredConversations.map((conv) => (
                            <ConversationCard
                              key={conv.id}
                              conversation={conv}
                              onViewDetail={() => viewConversation(conv)}
                            />
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Empty conversation state when connected */}
            {gatewayStatus.connected && gatewayStatus.conversations.length === 0 && (
              <div className="rounded-lg border border-hermes-border bg-hermes-surface/50 p-4 text-center">
                <MessageSquare className="w-6 h-6 text-muted-foreground mx-auto mb-2 opacity-40" />
                <div className="text-xs text-muted-foreground">No conversations yet</div>
                <div className="text-[10px] text-muted-foreground/60 mt-0.5">
                  Conversations will appear here when the gateway receives messages
                </div>
              </div>
            )}

            {/* Connection Log */}
            <div className="rounded-lg border border-hermes-border bg-hermes-surface/50 overflow-hidden">
              <button
                onClick={() => setLogExpanded(!logExpanded)}
                className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-hermes-surface/80 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-hermes-teal" />
                  <span className="text-xs font-medium text-hermes-cornsilk">Connection Log</span>
                  <Badge className="bg-hermes-teal/10 text-hermes-teal border border-hermes-teal/30 text-[9px] px-1.5 py-0">
                    {connectionLog.length}
                  </Badge>
                </div>
                {logExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                )}
              </button>

              <AnimatePresence>
                {logExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden"
                  >
                    <div className="max-h-48 overflow-y-auto custom-scrollbar px-2 pb-2 space-y-0.5">
                      {connectionLog.length === 0 ? (
                        <div className="py-3 text-center text-[10px] text-muted-foreground">
                          No log entries yet
                        </div>
                      ) : (
                        connectionLog.map((entry) => {
                          const config = logTypeConfig[entry.type]
                          const Icon = config.icon
                          return (
                            <div
                              key={entry.id}
                              className={`flex items-start gap-2 rounded px-2 py-1.5 text-[10px] ${config.bg}`}
                            >
                              <Icon className={`w-3 h-3 flex-shrink-0 mt-0.5 ${config.color}`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className={`${config.color} font-medium`}>{entry.event}</span>
                                  <span className="text-muted-foreground/50">
                                    {formatDistanceToNow(entry.timestamp, { addSuffix: true })}
                                  </span>
                                </div>
                                {entry.details && (
                                  <div className="text-muted-foreground/70 mt-0.5 break-all">
                                    {entry.details}
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })
                      )}
                      <div ref={logEndRef} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Help / Instructions (disconnected) */}
            {!gatewayStatus.connected && (
              <div className="rounded-lg border border-hermes-border/50 bg-hermes-bg/30 p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-3.5 h-3.5 text-hermes-gold" />
                  <span className="text-xs font-medium text-hermes-cornsilk">How to Connect</span>
                </div>
                <ol className="text-[10px] text-muted-foreground space-y-1.5 ml-5 list-decimal">
                  <li>Start the Hermes Gateway on your machine</li>
                  <li>Enable <span className="text-hermes-gold font-medium">&quot;Auto-scan&quot;</span> to detect automatically, or click <span className="text-hermes-gold font-medium">&quot;Scan for Gateway&quot;</span></li>
                  <li>Enable <span className="text-hermes-gold font-medium">&quot;Auto-connect&quot;</span> to connect when found, or click Connect manually</li>
                  <li>Once connected, conversation history will appear above</li>
                </ol>
                <div className="mt-2 pt-2 border-t border-hermes-border/30">
                  <div className="text-[10px] text-muted-foreground/60">
                    Default ports: <span className="font-mono text-hermes-teal">{SCAN_PORTS.map((p) => `:${p}`).join(', ')}</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ─── Conversation Card ────────────────────────────────────────────────────────
function ConversationCard({
  conversation,
  onViewDetail,
}: {
  conversation: ConversationSummary
  onViewDetail: () => void
}) {
  return (
    <div
      className="rounded-md border border-hermes-border bg-hermes-bg/40 px-2.5 py-2 hover-lift hover-glow transition-all duration-200 cursor-pointer group"
      onClick={onViewDetail}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-medium text-hermes-cornsilk truncate group-hover:text-hermes-gold transition-colors">
            {conversation.title}
          </div>
          <div className="text-[10px] text-muted-foreground truncate mt-0.5">
            {conversation.lastMessage}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <Badge className="bg-hermes-teal/10 text-hermes-teal border border-hermes-teal/30 text-[9px] px-1.5 py-0">
            {conversation.model.split('-').slice(0, 2).join('-')}
          </Badge>
          <ArrowRight className="w-3 h-3 text-muted-foreground/40 group-hover:text-hermes-gold transition-colors" />
        </div>
      </div>
      <div className="flex items-center gap-2 mt-1.5 text-[9px] text-muted-foreground/60">
        <div className="flex items-center gap-1">
          <MessageSquare className="w-2.5 h-2.5" />
          {conversation.messageCount} msgs
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-2.5 h-2.5" />
          {formatDistanceToNow(conversation.timestamp, { addSuffix: true })}
        </div>
      </div>
    </div>
  )
}

// ─── Conversation Detail View ─────────────────────────────────────────────────
function ConversationDetailView({
  conversation,
  onBack,
  onCopy,
}: {
  conversation: ConversationDetail
  onBack: () => void
  onCopy: (text: string) => void
}) {
  return (
    <div className="space-y-3">
      {/* Back button + header */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="h-7 text-[10px] px-2 gap-1 text-muted-foreground hover:text-hermes-gold cursor-pointer"
        >
          ← Back
        </Button>
      </div>

      {/* Conversation info */}
      <div className="rounded-lg border border-hermes-border bg-hermes-surface/50 p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Hash className="w-3.5 h-3.5 text-hermes-gold" />
            <span className="text-xs font-medium text-hermes-cornsilk">{conversation.title}</span>
          </div>
          <Badge className="bg-hermes-teal/10 text-hermes-teal border border-hermes-teal/30 text-[9px] px-1.5 py-0">
            {conversation.model}
          </Badge>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <MessageSquare className="w-2.5 h-2.5" />
            {conversation.messages.length} messages
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            {formatDistanceToNow(conversation.updatedAt, { addSuffix: true })}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
        {conversation.messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-lg border p-3 ${
              msg.role === 'user'
                ? 'border-hermes-gold/20 bg-hermes-gold/5 ml-4'
                : msg.role === 'system'
                ? 'border-hermes-warning/20 bg-hermes-warning/5'
                : 'border-hermes-border bg-hermes-surface/50 mr-4'
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <div className={`flex items-center justify-center w-5 h-5 rounded-full ${
                msg.role === 'user'
                  ? 'bg-hermes-gold/20 text-hermes-gold'
                  : msg.role === 'system'
                  ? 'bg-hermes-warning/20 text-hermes-warning'
                  : 'bg-hermes-teal/20 text-hermes-teal'
              }`}>
                {msg.role === 'user' ? (
                  <User className="w-3 h-3" />
                ) : msg.role === 'system' ? (
                  <Zap className="w-3 h-3" />
                ) : (
                  <Bot className="w-3 h-3" />
                )}
              </div>
              <span className={`text-[10px] font-medium capitalize ${
                msg.role === 'user' ? 'text-hermes-gold' : msg.role === 'system' ? 'text-hermes-warning' : 'text-hermes-teal'
              }`}>
                {msg.role}
              </span>
              <span className="text-[9px] text-muted-foreground/50 ml-auto">
                {formatDistanceToNow(msg.timestamp, { addSuffix: true })}
              </span>
            </div>
            <div className="text-[11px] text-hermes-cornsilk/90 whitespace-pre-wrap leading-relaxed">
              {msg.content}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

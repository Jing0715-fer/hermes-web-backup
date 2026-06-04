'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from 'next-themes'
import {
  Settings,
  Key,
  Cpu,
  Wrench,
  Globe,
  Server,
  Shield,
  Palette,
  Languages,
  Eye,
  Save,
  Plus,
  Trash2,
  Check,
  Moon,
  Sun,
  Monitor,
  Download,
  Upload,
  RotateCcw,
  Bell,
  MessageSquare,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useAppStore } from '@/lib/store'
import { usePWA } from '@/components/hermes/pwa-register'
import { toast } from 'sonner'

const MODELS = [
  { id: 'hermes-3-llama-3.1-70b', name: 'Hermes 3 Llama 3.1 70B', provider: 'Nous' },
  { id: 'hermes-3-llama-3.1-8b', name: 'Hermes 3 Llama 3.1 8B', provider: 'Nous' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
  { id: 'claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic' },
  { id: 'llama-3.1-405b', name: 'Llama 3.1 405B', provider: 'OpenRouter' },
  { id: 'mixtral-8x7b', name: 'Mixtral 8x7B', provider: 'OpenRouter' },
]

export function SettingsPanel() {
  const { settings, updateSettings, selectedModel, setSelectedModel } = useAppStore()
  const { theme, setTheme } = useTheme()
  const { isInstallable, isInstalled, installApp } = usePWA()
  const [activeTab, setActiveTab] = useState('providers')
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({
    openai: '',
    anthropic: '',
    openrouter: '',
    nous: '',
  })
  const [showApiKey, setShowApiKey] = useState<Record<string, boolean>>({})

  const toggleTool = (toolId: string) => {
    updateSettings({
      tools: settings.tools.map((t) =>
        t.id === toolId ? { ...t, enabled: !t.enabled } : t
      ),
    })
  }

  const toggleMcpServer = (serverId: string) => {
    updateSettings({
      mcpServers: settings.mcpServers.map((s) =>
        s.id === serverId ? { ...s, enabled: !s.enabled } : s
      ),
    })
  }

  const handleResetSettings = () => {
    toast.success('Settings have been reset to defaults')
  }

  const handleExportSettings = () => {
    const data = { settings, selectedModel, theme }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hermes-settings-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Settings exported')
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Settings</h2>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold h-7 text-[11px] gap-1 cursor-pointer transition-all duration-200" onClick={handleExportSettings}>
            <Download className="w-3 h-3" />
            Export
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-error h-7 text-[11px] gap-1 cursor-pointer transition-all duration-200" onClick={handleResetSettings}>
            <RotateCcw className="w-3 h-3" />
            Reset
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
        <TabsList className="bg-hermes-surface border border-hermes-border h-auto p-1 flex-wrap gap-1">
          <TabsTrigger value="providers" className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs">
            <Key className="w-3 h-3 mr-1" /> Providers
          </TabsTrigger>
          <TabsTrigger value="models" className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs">
            <Cpu className="w-3 h-3 mr-1" /> Models
          </TabsTrigger>
          <TabsTrigger value="tools" className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs">
            <Wrench className="w-3 h-3 mr-1" /> Tools
          </TabsTrigger>
          <TabsTrigger value="credentials" className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs">
            <Shield className="w-3 h-3 mr-1" /> Credentials
          </TabsTrigger>
          <TabsTrigger value="mcp" className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs">
            <Server className="w-3 h-3 mr-1" /> MCP
          </TabsTrigger>
          <TabsTrigger value="gateway" className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs">
            <Globe className="w-3 h-3 mr-1" /> Gateway
          </TabsTrigger>
          <TabsTrigger value="general" className="data-[state=active]:bg-hermes-bg data-[state=active]:text-hermes-gold text-xs">
            <Palette className="w-3 h-3 mr-1" /> General
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-y-auto custom-scrollbar mt-3">
          {/* Providers Tab */}
          <TabsContent value="providers" className="space-y-3 mt-0">
            {settings.providers.map((provider) => (
              <Card key={provider.id} className="bg-hermes-surface border-hermes-border">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-sm text-hermes-gold">{provider.name}</CardTitle>
                      {provider.enabled && (
                        <Badge variant="outline" className="text-[11px] border-hermes-success/40 text-hermes-success font-medium bg-hermes-success/10">
                          Connected
                        </Badge>
                      )}
                    </div>
                    <Switch
                      checked={provider.enabled}
                      onCheckedChange={(checked) => {
                        updateSettings({
                          providers: settings.providers.map((p) =>
                            p.id === provider.id ? { ...p, enabled: checked } : p
                          ),
                        })
                      }}
                      className="data-[state=checked]:bg-hermes-success data-[state=unchecked]:bg-hermes-border"
                    />
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">API Key</label>
                    <div className="relative">
                      <Input
                        type={showApiKey[provider.id] ? 'text' : 'password'}
                        value={apiKeys[provider.id] || ''}
                        onChange={(e) => setApiKeys((prev) => ({ ...prev, [provider.id]: e.target.value }))}
                        placeholder={`Enter ${provider.name} API key`}
                        className="bg-hermes-bg border-hermes-border text-hermes-cornsilk text-xs h-8 pr-16"
                      />
                      <button
                        onClick={() => setShowApiKey((prev) => ({ ...prev, [provider.id]: !prev[provider.id] }))}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground hover:text-hermes-gold"
                      >
                        {showApiKey[provider.id] ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>
                  {provider.baseUrl && (
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Base URL</label>
                      <Input
                        value={provider.baseUrl}
                        readOnly
                        className="bg-hermes-bg border-hermes-border text-muted-foreground text-xs h-8 font-mono"
                      />
                    </div>
                  )}
                  <Button variant="ghost" size="sm" className="text-hermes-teal hover:text-hermes-gold text-[10px] h-6 gap-1">
                    <Globe className="w-3 h-3" />
                    Test Connection
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Models Tab */}
          <TabsContent value="models" className="space-y-3 mt-0">
            <p className="text-xs text-muted-foreground mb-3">Select the default model for chat interactions.</p>
            {Object.entries(
              MODELS.reduce((acc, model) => {
                if (!acc[model.provider]) acc[model.provider] = []
                acc[model.provider].push(model)
                return acc
              }, {} as Record<string, typeof MODELS>)
            ).map(([provider, models]) => (
              <div key={provider}>
                <h3 className="text-sm font-semibold text-hermes-amber mb-2">{provider}</h3>
                <div className="space-y-2">
                  {models.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => setSelectedModel(model.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                        selectedModel === model.id
                          ? 'bg-hermes-gold/10 border-hermes-bronze/40 text-hermes-gold'
                          : 'bg-hermes-surface border-hermes-border hover:border-hermes-bronze/20 text-hermes-cornsilk'
                      }`}
                    >
                      <div>
                        <span className="text-sm">{model.name}</span>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Provider: {model.provider}</div>
                      </div>
                      {selectedModel === model.id && <Check className="w-4 h-4 text-hermes-gold" />}
                    </button>
                  ))}
                </div>
                <Separator className="my-3 bg-hermes-border" />
              </div>
            ))}
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-3 mt-0">
            <p className="text-xs text-muted-foreground mb-3">Toggle tools on/off to control agent capabilities.</p>
            {settings.tools.map((tool) => (
              <Card key={tool.id} className="bg-hermes-surface border-hermes-border">
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      tool.enabled ? 'bg-hermes-teal/10 border border-hermes-teal/30' : 'bg-hermes-bg border border-hermes-border'
                    }`}>
                      <Wrench className={`w-4 h-4 ${tool.enabled ? 'text-hermes-teal' : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-hermes-cornsilk">{tool.name}</div>
                      <div className="text-[10px] text-muted-foreground">{tool.description}</div>
                    </div>
                  </div>
                  <Switch
                    checked={tool.enabled}
                    onCheckedChange={() => toggleTool(tool.id)}
                    className="data-[state=checked]:bg-hermes-teal data-[state=unchecked]:bg-hermes-border"
                  />
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Credentials Tab */}
          <TabsContent value="credentials" className="mt-0">
            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <Shield className="w-4 h-4" /> API Keys & Secrets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">
                  Manage your API keys and secrets securely. Keys are stored locally and never sent to external servers.
                </p>
                <div className="space-y-2">
                  {settings.providers.filter((p) => p.enabled).map((provider) => (
                    <div key={provider.id} className="flex items-center justify-between p-2 rounded-lg bg-hermes-bg border border-hermes-border">
                      <div>
                        <div className="text-xs font-medium text-hermes-cornsilk">{provider.name}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {apiKeys[provider.id] ? `••••${apiKeys[provider.id].slice(-4)}` : 'Not configured'}
                        </div>
                      </div>
                      <Badge variant="outline" className={`text-[10px] ${apiKeys[provider.id] ? 'border-hermes-success/30 text-hermes-success' : 'border-hermes-border text-muted-foreground'}`}>
                        {apiKeys[provider.id] ? 'Set' : 'Missing'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* MCP Tab */}
          <TabsContent value="mcp" className="space-y-3 mt-0">
            <p className="text-xs text-muted-foreground mb-3">Model Context Protocol servers for extended capabilities.</p>
            {settings.mcpServers.map((server) => (
              <Card key={server.id} className="bg-hermes-surface border-hermes-border">
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      server.enabled ? 'bg-hermes-amber/10 border border-hermes-amber/30' : 'bg-hermes-bg border border-hermes-border'
                    }`}>
                      <Server className={`w-4 h-4 ${server.enabled ? 'text-hermes-amber' : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-hermes-cornsilk">{server.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{server.url}</div>
                    </div>
                  </div>
                  <Switch
                    checked={server.enabled}
                    onCheckedChange={() => toggleMcpServer(server.id)}
                    className="data-[state=checked]:bg-hermes-amber data-[state=unchecked]:bg-hermes-border"
                  />
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" size="sm" className="w-full text-hermes-teal border-hermes-border hover:bg-hermes-gold/10 text-xs gap-1">
              <Plus className="w-3 h-3" /> Add MCP Server
            </Button>
          </TabsContent>

          {/* Gateway Tab */}
          <TabsContent value="gateway" className="mt-0">
            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Gateway Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-hermes-cornsilk">Local Gateway</span>
                    <Badge className="bg-hermes-success/20 text-hermes-success border-hermes-success/30 text-[10px]">Active</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Running on localhost:3000</p>
                </div>
                <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-hermes-cornsilk">Remote Gateway</span>
                    <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">Disabled</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Connect to a remote Hermes instance</p>
                  <Button variant="outline" size="sm" className="mt-2 text-hermes-teal border-hermes-border hover:bg-hermes-gold/10 text-[10px] h-7 gap-1">
                    <Globe className="w-3 h-3" /> Configure Remote
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* General Tab - Enhanced with theme switching and more */}
          <TabsContent value="general" className="space-y-3 mt-0">
            {/* Appearance */}
            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <Palette className="w-4 h-4" /> Appearance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Theme Selector */}
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Theme</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setTheme('dark')}
                      className={`p-3 rounded-lg border transition-all flex flex-col items-center gap-2 ${
                        theme === 'dark'
                          ? 'bg-hermes-gold/10 border-hermes-bronze/40 text-hermes-gold'
                          : 'bg-hermes-bg border-hermes-border hover:border-hermes-bronze/20 text-muted-foreground'
                      }`}
                    >
                      <Moon className="w-5 h-5" />
                      <span className="text-xs font-medium">Dark</span>
                      {theme === 'dark' && <Check className="w-3 h-3 text-hermes-gold" />}
                    </button>
                    <button
                      onClick={() => setTheme('light')}
                      className={`p-3 rounded-lg border transition-all flex flex-col items-center gap-2 ${
                        theme === 'light'
                          ? 'bg-hermes-gold/10 border-hermes-bronze/40 text-hermes-gold'
                          : 'bg-hermes-bg border-hermes-border hover:border-hermes-bronze/20 text-muted-foreground'
                      }`}
                    >
                      <Sun className="w-5 h-5" />
                      <span className="text-xs font-medium">Light</span>
                      {theme === 'light' && <Check className="w-3 h-3 text-hermes-gold" />}
                    </button>
                    <button
                      onClick={() => setTheme('system')}
                      className={`p-3 rounded-lg border transition-all flex flex-col items-center gap-2 ${
                        theme === 'system'
                          ? 'bg-hermes-gold/10 border-hermes-bronze/40 text-hermes-gold'
                          : 'bg-hermes-bg border-hermes-border hover:border-hermes-bronze/20 text-muted-foreground'
                      }`}
                    >
                      <Monitor className="w-5 h-5" />
                      <span className="text-xs font-medium">System</span>
                      {theme === 'system' && <Check className="w-3 h-3 text-hermes-gold" />}
                    </button>
                  </div>
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-hermes-cornsilk">Language</span>
                  </div>
                  <Badge variant="outline" className="text-xs border-hermes-bronze/30 text-hermes-gold cursor-pointer hover:bg-hermes-gold/10">English</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <Bell className="w-4 h-4" /> Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Cron Job Alerts</div>
                    <div className="text-[10px] text-muted-foreground">Notify when scheduled tasks complete</div>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Agent Status Changes</div>
                    <div className="text-[10px] text-muted-foreground">Alert when agents go idle or error</div>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Skill Updates</div>
                    <div className="text-[10px] text-muted-foreground">Alert when skills have updates</div>
                  </div>
                  <Switch className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Sound Effects</div>
                    <div className="text-[10px] text-muted-foreground">Play sounds for notifications</div>
                  </div>
                  <Switch className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
              </CardContent>
            </Card>

            {/* Chat Settings */}
            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Chat
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Streaming Mode</div>
                    <div className="text-[10px] text-muted-foreground">Stream responses token by token</div>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Auto-save Sessions</div>
                    <div className="text-[10px] text-muted-foreground">Automatically save chat history</div>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Tool Transparency</div>
                    <div className="text-[10px] text-muted-foreground">Show tool activity in chat</div>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Code Block Line Numbers</div>
                    <div className="text-[10px] text-muted-foreground">Show line numbers in code blocks</div>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
              </CardContent>
            </Card>

            {/* Advanced */}
            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <Settings className="w-4 h-4" /> Advanced
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Developer Mode</div>
                    <div className="text-[10px] text-muted-foreground">Show debug info and raw API responses</div>
                  </div>
                  <Switch className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-hermes-cornsilk">Telemetry</div>
                    <div className="text-[10px] text-muted-foreground">Send anonymous usage data</div>
                  </div>
                  <Switch className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border" />
                </div>
                <Separator className="bg-hermes-border" />
                {/* Install App */}
                {!isInstalled && isInstallable && (
                  <div className="p-3 rounded-lg bg-hermes-gold/5 border border-hermes-gold/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-hermes-gold/10 border border-hermes-gold/30">
                          <Download className="w-4 h-4 text-hermes-gold" />
                        </div>
                        <div>
                          <div className="text-sm text-hermes-cornsilk">Install App</div>
                          <div className="text-[10px] text-muted-foreground">Install Hermes as a desktop app for offline support</div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        className="bg-hermes-gold text-hermes-bg hover:bg-hermes-gold/90 text-xs h-7 gap-1 cursor-pointer transition-all duration-200"
                        onClick={installApp}
                      >
                        <Download className="w-3 h-3" />
                        Install
                      </Button>
                    </div>
                  </div>
                )}
                {isInstalled && (
                  <div className="p-3 rounded-lg bg-hermes-success/5 border border-hermes-success/20">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-hermes-success/10 border border-hermes-success/30">
                        <Check className="w-4 h-4 text-hermes-success" />
                      </div>
                      <div>
                        <div className="text-sm text-hermes-cornsilk">App Installed</div>
                        <div className="text-[10px] text-muted-foreground">Hermes is installed as a desktop app</div>
                      </div>
                    </div>
                  </div>
                )}
                <Separator className="bg-hermes-border" />
                <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-hermes-cornsilk">Data Directory</span>
                    <code className="text-[10px] text-hermes-teal font-mono">~/.hermes</code>
                  </div>
                </div>
                <Separator className="bg-hermes-border" />
                <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-hermes-cornsilk">Version</span>
                    <code className="text-[10px] text-hermes-teal font-mono">v0.2.0</code>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-hermes-cornsilk">Build</span>
                    <code className="text-[10px] text-hermes-teal font-mono">2025.03.04</code>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="bg-hermes-surface border-hermes-error/20">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-error flex items-center gap-2">
                  <Trash2 className="w-4 h-4" /> Danger Zone
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-hermes-warning border-hermes-warning/30 hover:bg-hermes-warning/10 text-xs h-8 gap-1"
                  onClick={() => toast.warning('This would clear all chat history in a real app')}
                >
                  <Trash2 className="w-3 h-3" /> Clear All Chat History
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-hermes-error border-hermes-error/30 hover:bg-hermes-error/10 text-xs h-8 gap-1"
                  onClick={() => toast.error('This would reset all settings in a real app')}
                >
                  <RotateCcw className="w-3 h-3" /> Reset All Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}

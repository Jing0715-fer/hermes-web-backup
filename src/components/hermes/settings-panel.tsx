'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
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
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useAppStore } from '@/lib/store'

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
  const [activeTab, setActiveTab] = useState('providers')
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({
    openai: '',
    anthropic: '',
    openrouter: '',
    nous: '',
  })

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

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Settings</h2>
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
                        <Badge variant="outline" className="text-[10px] border-hermes-success/30 text-hermes-success">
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
                    <Input
                      type="password"
                      value={apiKeys[provider.id] || ''}
                      onChange={(e) => setApiKeys((prev) => ({ ...prev, [provider.id]: e.target.value }))}
                      placeholder={`Enter ${provider.name} API key`}
                      className="bg-hermes-bg border-hermes-border text-hermes-cornsilk text-xs h-8"
                    />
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
                      <span className="text-sm">{model.name}</span>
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
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* General Tab */}
          <TabsContent value="general" className="space-y-3 mt-0">
            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <Palette className="w-4 h-4" /> Appearance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-hermes-cornsilk">Theme</span>
                  </div>
                  <Badge variant="outline" className="text-xs border-hermes-bronze/30 text-hermes-gold">Dark (Default)</Badge>
                </div>
                <Separator className="bg-hermes-border" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-hermes-cornsilk">Language</span>
                  </div>
                  <Badge variant="outline" className="text-xs border-hermes-border text-muted-foreground">English</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-hermes-surface border-hermes-border">
              <CardHeader>
                <CardTitle className="text-sm text-hermes-gold flex items-center gap-2">
                  <Settings className="w-4 h-4" /> Advanced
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
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}

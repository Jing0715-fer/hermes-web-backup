'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UserCog,
  Plus,
  Check,
  Shield,
  MessageSquare,
  Sparkles,
  Settings,
  Loader2,
  Search,
  X,
  Download,
  Upload,
  Copy,
  Trash2,
  ChevronRight,
  Cpu,
  ThermometerSun,
  Maximize2,
  Zap,
  Globe,
  FileText,
  Eye,
  EyeOff,
  Activity,
  Layers,
  Lock,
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
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'

// --- Types ---

interface ProfileConfig {
  model: string
  temperature: number
  maxTokens: number
  topP: number
  frequencyPenalty: number
  presencePenalty: number
  systemPrompt: string
  apiEndpoint: string
  streamResponse: boolean
  contextWindow: number
}

interface Profile {
  id: string
  name: string
  isActive: boolean
  description: string
  hasIsolatedConfig: boolean
  hasIsolatedSkills: boolean
  hasIsolatedSessions: boolean
  config: ProfileConfig
  createdAt: string
  lastModified: string
}

// --- Default config ---

const DEFAULT_CONFIG: ProfileConfig = {
  model: 'hermes-3-llama-3.1-8b',
  temperature: 0.7,
  maxTokens: 4096,
  topP: 0.9,
  frequencyPenalty: 0,
  presencePenalty: 0,
  systemPrompt: 'You are a helpful AI assistant.',
  apiEndpoint: 'https://api.example.com/v1',
  streamResponse: true,
  contextWindow: 8192,
}

// --- Helpers ---

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHr = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)

  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHr < 24) return `${diffHr}h ago`
  if (diffDay < 30) return `${diffDay}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// --- Component ---

export function ProfilesPanel() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null)
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null)

  // New profile form
  const [newProfileName, setNewProfileName] = useState('')
  const [newProfileDesc, setNewProfileDesc] = useState('')
  const [newIsolatedConfig, setNewIsolatedConfig] = useState(false)
  const [newIsolatedSkills, setNewIsolatedSkills] = useState(false)
  const [newIsolatedSessions, setNewIsolatedSessions] = useState(false)

  // Profile switching
  const [switchingProfile, setSwitchingProfile] = useState(false)
  const [switchingTo, setSwitchingTo] = useState<string | null>(null)

  // Config editor state
  const [editingConfig, setEditingConfig] = useState<ProfileConfig | null>(null)
  const [showApiEndpoint, setShowApiEndpoint] = useState(false)

  // Import ref
  const fileInputRef = useRef<HTMLInputElement>(null)

  // --- Load profiles from API ---
  useEffect(() => {
    let cancelled = false
    async function loadProfiles() {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch('/api/profiles')
        if (!res.ok) throw new Error(`Failed to load profiles: ${res.status}`)
        const data = await res.json()
        if (cancelled) return
        const apiProfiles: Profile[] = (data.profiles || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          isActive: !!p.isDefault,
          description: p.description || '',
          hasIsolatedConfig: !!p.resources?.config,
          hasIsolatedSkills: !!p.resources?.skills,
          hasIsolatedSessions: !!p.resources?.sessions,
          config: {
            model: p.model || '',
            temperature: p.temperature ?? 0.7,
            systemPrompt: '',
            maxTokens: 4096,
            topP: 0.9,
            frequencyPenalty: 0,
            presencePenalty: 0,
            apiEndpoint: '',
            streamResponse: true,
            contextWindow: 8192,
          },
          createdAt: p.lastActive || new Date().toISOString(),
          lastModified: p.lastActive || new Date().toISOString(),
        }))
        setProfiles(apiProfiles)
      } catch (err: any) {
        if (cancelled) return
        setError(err.message || 'Failed to load profiles')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadProfiles()
    return () => { cancelled = true }
  }, [])

  // --- Filtered profiles ---
  const filteredProfiles = profiles.filter((p) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
  })

  // --- Stats ---
  const activeProfile = profiles.find((p) => p.isActive)
  const isolatedConfigCount = profiles.filter((p) => p.hasIsolatedConfig).length
  const isolatedSkillsCount = profiles.filter((p) => p.hasIsolatedSkills).length
  const isolatedSessionsCount = profiles.filter((p) => p.hasIsolatedSessions).length

  // --- Actions ---

  const switchProfile = useCallback((id: string) => {
    setSwitchingProfile(true)
    setSwitchingTo(id)
    setTimeout(() => {
      setProfiles((prev) => prev.map((p) => ({ ...p, isActive: p.id === id })))
      setSwitchingProfile(false)
      setSwitchingTo(null)
      toast.success('Profile Switched', {
        description: `Now using ${profiles.find((p) => p.id === id)?.name} profile.`,
      })
    }, 800)
  }, [profiles])

  const deleteProfile = useCallback((id: string) => {
    setProfiles((prev) => {
      const filtered = prev.filter((p) => p.id !== id)
      if (filtered.every((p) => !p.isActive) && filtered.length > 0) {
        filtered[0].isActive = true
      }
      return filtered
    })
    toast.success('Profile Deleted', { description: 'The profile has been removed.' })
  }, [])

  const addProfile = useCallback(() => {
    if (!newProfileName.trim()) return
    const newProfile: Profile = {
      id: `profile-${Date.now()}`,
      name: newProfileName.trim(),
      isActive: false,
      description: newProfileDesc.trim() || 'Custom profile',
      hasIsolatedConfig: newIsolatedConfig,
      hasIsolatedSkills: newIsolatedSkills,
      hasIsolatedSessions: newIsolatedSessions,
      config: { ...DEFAULT_CONFIG },
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    }
    setProfiles((prev) => [...prev, newProfile])
    setNewProfileName('')
    setNewProfileDesc('')
    setNewIsolatedConfig(false)
    setNewIsolatedSkills(false)
    setNewIsolatedSessions(false)
    setDialogOpen(false)
    toast.success('Profile Created', { description: `"${newProfile.name}" has been created.` })
  }, [newProfileName, newProfileDesc, newIsolatedConfig, newIsolatedSkills, newIsolatedSessions])

  const duplicateProfile = useCallback((profile: Profile) => {
    const dup: Profile = {
      ...profile,
      id: `profile-${Date.now()}`,
      name: `${profile.name} (Copy)`,
      isActive: false,
      config: { ...profile.config },
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    }
    setProfiles((prev) => [...prev, dup])
    toast.success('Profile Duplicated', { description: `"${dup.name}" has been created.` })
  }, [])

  const exportProfile = useCallback((profile: Profile) => {
    const exportData = {
      name: profile.name,
      description: profile.description,
      hasIsolatedConfig: profile.hasIsolatedConfig,
      hasIsolatedSkills: profile.hasIsolatedSkills,
      hasIsolatedSessions: profile.hasIsolatedSessions,
      config: profile.config,
    }
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${profile.name.toLowerCase().replace(/\s+/g, '-')}-profile.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Profile Exported', { description: `"${profile.name}" saved as JSON.` })
  }, [])

  const importProfile = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string)
        if (!data.name) {
          toast.error('Import Failed', { description: 'Invalid profile file: missing name.' })
          return
        }
        const imported: Profile = {
          id: `profile-${Date.now()}`,
          name: data.name || 'Imported Profile',
          isActive: false,
          description: data.description || 'Imported from file',
          hasIsolatedConfig: data.hasIsolatedConfig ?? false,
          hasIsolatedSkills: data.hasIsolatedSkills ?? false,
          hasIsolatedSessions: data.hasIsolatedSessions ?? false,
          config: data.config ? { ...DEFAULT_CONFIG, ...data.config } : { ...DEFAULT_CONFIG },
          createdAt: new Date().toISOString(),
          lastModified: new Date().toISOString(),
        }
        setProfiles((prev) => [...prev, imported])
        toast.success('Profile Imported', { description: `"${imported.name}" has been added.` })
      } catch {
        toast.error('Import Failed', { description: 'Could not parse the JSON file.' })
      }
    }
    reader.readAsText(file)
    // Reset file input
    e.target.value = ''
  }, [])

  const openDetail = useCallback((profile: Profile) => {
    setSelectedProfile(profile)
    setEditingConfig({ ...profile.config })
    setShowApiEndpoint(false)
    setDetailOpen(true)
  }, [])

  const saveConfig = useCallback(() => {
    if (!selectedProfile || !editingConfig) return
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === selectedProfile.id
          ? { ...p, config: editingConfig, lastModified: new Date().toISOString() }
          : p
      )
    )
    setSelectedProfile((prev) =>
      prev ? { ...prev, config: editingConfig, lastModified: new Date().toISOString() } : prev
    )
    toast.success('Config Saved', { description: 'Profile configuration has been updated.' })
  }, [selectedProfile, editingConfig])

  // --- Config field definitions ---
  const configFields: { key: keyof ProfileConfig; label: string; type: 'number' | 'text' | 'toggle'; icon: React.ReactNode; min?: number; max?: number; step?: number }[] = [
    { key: 'model', label: 'Model', type: 'text', icon: <Cpu className="w-3.5 h-3.5 text-hermes-teal" /> },
    { key: 'temperature', label: 'Temperature', type: 'number', icon: <ThermometerSun className="w-3.5 h-3.5 text-hermes-warning" />, min: 0, max: 2, step: 0.1 },
    { key: 'maxTokens', label: 'Max Tokens', type: 'number', icon: <Maximize2 className="w-3.5 h-3.5 text-hermes-teal" />, min: 256, max: 32768, step: 256 },
    { key: 'topP', label: 'Top P', type: 'number', icon: <Zap className="w-3.5 h-3.5 text-hermes-gold" />, min: 0, max: 1, step: 0.05 },
    { key: 'frequencyPenalty', label: 'Frequency Penalty', type: 'number', icon: <Activity className="w-3.5 h-3.5 text-hermes-success" />, min: 0, max: 2, step: 0.1 },
    { key: 'presencePenalty', label: 'Presence Penalty', type: 'number', icon: <Globe className="w-3.5 h-3.5 text-hermes-teal" />, min: 0, max: 2, step: 0.1 },
    { key: 'contextWindow', label: 'Context Window', type: 'number', icon: <Layers className="w-3.5 h-3.5 text-hermes-bronze" />, min: 1024, max: 131072, step: 1024 },
    { key: 'apiEndpoint', label: 'API Endpoint', type: 'text', icon: <Globe className="w-3.5 h-3.5 text-hermes-teal" /> },
    { key: 'streamResponse', label: 'Stream Response', type: 'toggle', icon: <Zap className="w-3.5 h-3.5 text-hermes-gold" /> },
  ]

  return (
    <div className="h-full flex flex-col p-4 relative">
      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileImport}
      />

      {/* Loading state */}
      {loading && (
        <div className="absolute inset-0 z-50 bg-hermes-bg/80 backdrop-blur-sm flex items-center justify-center rounded-lg">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-hermes-gold animate-spin" />
            <span className="text-sm text-hermes-gold">Loading profiles...</span>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="mb-3 p-3 rounded-lg bg-hermes-error/10 border border-hermes-error/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <X className="w-4 h-4 text-hermes-error flex-shrink-0" />
            <span className="text-xs text-hermes-error">{error}</span>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="text-xs text-hermes-gold hover:text-hermes-amber underline flex-shrink-0 ml-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading overlay for profile switch */}
      <AnimatePresence>
        {switchingProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-50 bg-hermes-bg/80 backdrop-blur-sm flex items-center justify-center rounded-lg"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="flex flex-col items-center gap-3"
            >
              <Loader2 className="w-8 h-8 text-hermes-gold animate-spin" />
              <span className="text-sm text-hermes-gold">Switching profile...</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-hermes-gold">Profiles</h2>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                onClick={importProfile}
                className="h-8 border-hermes-border text-hermes-gold hover:text-hermes-amber hover:border-hermes-bronze/30 px-2.5 transition-all duration-200"
              >
                <Upload className="w-3.5 h-3.5 mr-1" /> Import
              </Button>
            </TooltipTrigger>
            <TooltipContent>Import profile from JSON</TooltipContent>
          </Tooltip>
          <Button
            size="sm"
            className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1" /> New Profile
          </Button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search profiles..."
          className="bg-hermes-surface border-hermes-border text-hermes-cornsilk pl-9 pr-9 h-9 placeholder:text-gray-400"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-gold transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="bg-hermes-surface border border-hermes-border rounded-lg p-2.5 text-center">
          <div className="text-[11px] text-muted-foreground mb-1">Total</div>
          <div className="text-base font-bold text-hermes-gold">{profiles.length}</div>
        </div>
        <div className="bg-hermes-surface border border-hermes-border rounded-lg p-2.5 text-center">
          <div className="text-[11px] text-muted-foreground mb-1">Active</div>
          <div className="text-sm font-bold text-hermes-success truncate" title={activeProfile?.name}>
            {activeProfile?.name || '—'}
          </div>
        </div>
        <div className="bg-hermes-surface border border-hermes-border rounded-lg p-2.5 text-center">
          <div className="text-[11px] text-muted-foreground mb-1">Isolated</div>
          <div className="text-base font-bold text-hermes-teal">
            {profiles.filter((p) => p.hasIsolatedConfig || p.hasIsolatedSkills || p.hasIsolatedSessions).length}
          </div>
        </div>
        <div className="bg-hermes-surface border border-hermes-border rounded-lg p-2.5 text-center">
          <div className="text-[11px] text-muted-foreground mb-1">Shared</div>
          <div className="text-base font-bold text-hermes-cornsilk">
            {profiles.filter((p) => !p.hasIsolatedConfig && !p.hasIsolatedSkills && !p.hasIsolatedSessions).length}
          </div>
        </div>
      </div>

      {/* Isolation breakdown mini-bar */}
      <div className="flex items-center gap-3 mb-4 px-1">
        <div className="flex items-center gap-1.5">
          <Settings className="w-3 h-3 text-hermes-teal" />
          <span className="text-[11px] text-muted-foreground">{isolatedConfigCount} config</span>
        </div>
        <Separator orientation="vertical" className="h-3 bg-hermes-border" />
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-hermes-teal" />
          <span className="text-[11px] text-muted-foreground">{isolatedSkillsCount} skills</span>
        </div>
        <Separator orientation="vertical" className="h-3 bg-hermes-border" />
        <div className="flex items-center gap-1.5">
          <MessageSquare className="w-3 h-3 text-hermes-teal" />
          <span className="text-[11px] text-muted-foreground">{isolatedSessionsCount} sessions</span>
        </div>
      </div>

      {/* Profile list */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredProfiles.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16"
            >
              <div className="w-16 h-16 rounded-2xl bg-hermes-surface border border-hermes-border flex items-center justify-center mb-4">
                <UserCog className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-1">
                {searchQuery ? 'No profiles match your search' : 'No custom profiles yet'}
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                {searchQuery
                  ? 'Try a different search term'
                  : 'Create a new profile to isolate your settings, skills, and sessions'}
              </p>
              {searchQuery ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSearchQuery('')}
                  className="border-hermes-border text-hermes-teal hover:text-hermes-gold"
                >
                  Clear Search
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold"
                  onClick={() => setDialogOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-1" /> Create Profile
                </Button>
              )}
            </motion.div>
          )}

          {filteredProfiles.map((profile) => (
            <motion.div
              key={profile.id}
              layout
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <Card
                className={`bg-hermes-surface border-hermes-border hover-lift hover-glow press-effect cursor-pointer transition-all overflow-hidden ${
                  profile.isActive ? 'ring-1 ring-hermes-gold/30' : ''
                }`}
                onClick={() => openDetail(profile)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                          profile.isActive
                            ? 'bg-hermes-gold/20 border border-hermes-gold/40 pulse-gold'
                            : switchingTo === profile.id
                            ? 'bg-hermes-gold/10 border border-hermes-gold/20'
                            : 'bg-hermes-bg border border-hermes-border'
                        }`}
                      >
                        <UserCog
                          className={`w-5 h-5 transition-colors duration-300 ${
                            profile.isActive ? 'text-hermes-gold' : 'text-muted-foreground'
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-sm font-bold text-hermes-gold">{profile.name}</CardTitle>
                          <AnimatePresence mode="wait">
                            {profile.isActive && (
                              <motion.div
                                key="active-badge"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                              >
                                <Badge
                                  className="bg-hermes-gold/20 text-hermes-gold border border-hermes-gold/40 text-[10px] font-semibold"
                                  style={{ animation: 'badge-bounce 2s ease-in-out infinite' }}
                                >
                                  <span className="relative flex h-1.5 w-1.5 mr-1">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hermes-gold opacity-75" />
                                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-hermes-gold" />
                                  </span>
                                  ACTIVE
                                </Badge>
                              </motion.div>
                            )}
                            {switchingTo === profile.id && !profile.isActive && (
                              <motion.div
                                key="switching-spinner"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                              >
                                <Loader2 className="w-4 h-4 text-hermes-gold animate-spin" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <CardDescription className="text-[11px] text-muted-foreground/80 mt-0.5 line-clamp-1">
                          {profile.description}
                        </CardDescription>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground/50 flex-shrink-0" />
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {/* Isolation badges */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {profile.hasIsolatedConfig && (
                      <Badge variant="outline" className="text-[10px] border-hermes-teal/30 text-hermes-teal bg-hermes-teal/5">
                        <Settings className="w-3 h-3 mr-0.5" /> Config
                      </Badge>
                    )}
                    {profile.hasIsolatedSkills && (
                      <Badge variant="outline" className="text-[10px] border-hermes-teal/30 text-hermes-teal bg-hermes-teal/5">
                        <Sparkles className="w-3 h-3 mr-0.5" /> Skills
                      </Badge>
                    )}
                    {profile.hasIsolatedSessions && (
                      <Badge variant="outline" className="text-[10px] border-hermes-teal/30 text-hermes-teal bg-hermes-teal/5">
                        <MessageSquare className="w-3 h-3 mr-0.5" /> Sessions
                      </Badge>
                    )}
                    {!profile.hasIsolatedConfig && !profile.hasIsolatedSkills && !profile.hasIsolatedSessions && (
                      <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">
                        <Shield className="w-3 h-3 mr-0.5" /> Shared Resources
                      </Badge>
                    )}
                  </div>

                  {/* Model & quick info */}
                  <div className="flex items-center gap-2 mb-3 text-[11px] text-muted-foreground">
                    <Cpu className="w-3 h-3 text-hermes-teal" />
                    <span>{profile.config.model}</span>
                    <Separator orientation="vertical" className="h-3 bg-hermes-border" />
                    <span>temp: {profile.config.temperature}</span>
                    <Separator orientation="vertical" className="h-3 bg-hermes-border" />
                    <span>{formatDate(profile.lastModified)}</span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    {!profile.isActive && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => switchProfile(profile.id)}
                        disabled={switchingProfile}
                        className="h-7 text-xs border-hermes-border text-muted-foreground hover:text-hermes-gold hover:border-hermes-bronze/30"
                      >
                        Switch
                      </Button>
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => duplicateProfile(profile)}
                          className="h-7 text-xs text-muted-foreground hover:text-hermes-teal px-2 cursor-pointer transition-colors duration-200"
                        >
                          <Copy className="w-3.5 h-3.5 mr-1" /> Duplicate
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Duplicate profile</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => exportProfile(profile)}
                          className="h-7 text-xs text-muted-foreground hover:text-hermes-teal px-2 cursor-pointer transition-colors duration-200"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Export as JSON</TooltipContent>
                    </Tooltip>
                    {!profile.isActive && profiles.length > 1 && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDeleteTarget(profile)
                              setDeleteAlertOpen(true)
                            }}
                            className="h-7 text-xs text-muted-foreground hover:text-hermes-error px-2 cursor-pointer transition-colors duration-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete profile</TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* --- Create Profile Dialog --- */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-hermes-gold">Create Profile</DialogTitle>
            <DialogDescription className="text-muted-foreground">Create a new isolated profile</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Profile Name</label>
              <Input
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="My Profile"
                className="bg-hermes-bg border-hermes-border text-hermes-cornsilk placeholder:text-gray-400"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Description</label>
              <Textarea
                value={newProfileDesc}
                onChange={(e) => setNewProfileDesc(e.target.value)}
                placeholder="What is this profile for?"
                className="bg-hermes-bg border-hermes-border text-hermes-cornsilk resize-none placeholder:text-gray-400"
                rows={2}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-2 block">Isolation Settings</label>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-hermes-teal" />
                    <div>
                      <span className="text-xs text-hermes-cornsilk">Isolated Config</span>
                      <p className="text-[10px] text-muted-foreground">Separate provider and model settings</p>
                    </div>
                  </div>
                  <Switch
                    checked={newIsolatedConfig}
                    onCheckedChange={setNewIsolatedConfig}
                    className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                  />
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-hermes-teal" />
                    <div>
                      <span className="text-xs text-hermes-cornsilk">Isolated Skills</span>
                      <p className="text-[10px] text-muted-foreground">Separate installed skills</p>
                    </div>
                  </div>
                  <Switch
                    checked={newIsolatedSkills}
                    onCheckedChange={setNewIsolatedSkills}
                    className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                  />
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-hermes-teal" />
                    <div>
                      <span className="text-xs text-hermes-cornsilk">Isolated Sessions</span>
                      <p className="text-[10px] text-muted-foreground">Separate chat sessions</p>
                    </div>
                  </div>
                  <Switch
                    checked={newIsolatedSessions}
                    onCheckedChange={setNewIsolatedSessions}
                    className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-hermes-border text-muted-foreground"
            >
              Cancel
            </Button>
            <Button
              onClick={addProfile}
              disabled={!newProfileName.trim()}
              className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold disabled:opacity-50"
            >
              Create Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- Profile Detail Dialog --- */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
          {selectedProfile && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedProfile.isActive
                        ? 'bg-hermes-gold/20 border border-hermes-gold/40 pulse-gold'
                        : 'bg-hermes-bg border border-hermes-border'
                    }`}
                  >
                    <UserCog
                      className={`w-5 h-5 ${selectedProfile.isActive ? 'text-hermes-gold' : 'text-muted-foreground'}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <DialogTitle className="text-hermes-gold">{selectedProfile.name}</DialogTitle>
                      {selectedProfile.isActive && (
                        <Badge className="bg-hermes-gold/20 text-hermes-gold border border-hermes-gold/40 text-[10px] font-semibold">
                          <span className="relative flex h-1.5 w-1.5 mr-1">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-hermes-gold opacity-75" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-hermes-gold" />
                          </span>
                          ACTIVE
                        </Badge>
                      )}
                    </div>
                    <DialogDescription className="text-muted-foreground/80 text-xs mt-0.5">
                      {selectedProfile.description}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <Tabs defaultValue="overview" className="flex-1 overflow-hidden flex flex-col mt-2">
                <TabsList className="bg-hermes-bg border border-hermes-border w-full">
                  <TabsTrigger
                    value="overview"
                    className="data-[state=active]:bg-hermes-surface data-[state=active]:text-hermes-gold text-xs flex-1"
                  >
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="config"
                    className="data-[state=active]:bg-hermes-surface data-[state=active]:text-hermes-gold text-xs flex-1"
                  >
                    Config
                  </TabsTrigger>
                  <TabsTrigger
                    value="isolation"
                    className="data-[state=active]:bg-hermes-surface data-[state=active]:text-hermes-gold text-xs flex-1"
                  >
                    Isolation
                  </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="flex-1 overflow-y-auto custom-scrollbar mt-3 space-y-4">
                  {/* Profile info */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-hermes-teal" />
                        <span className="text-xs text-muted-foreground">Model</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk font-medium">{selectedProfile.config.model}</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                      <div className="flex items-center gap-2">
                        <ThermometerSun className="w-4 h-4 text-hermes-warning" />
                        <span className="text-xs text-muted-foreground">Temperature</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk font-medium">{selectedProfile.config.temperature}</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                      <div className="flex items-center gap-2">
                        <Maximize2 className="w-4 h-4 text-hermes-teal" />
                        <span className="text-xs text-muted-foreground">Max Tokens</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk font-medium">{selectedProfile.config.maxTokens.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-hermes-bronze" />
                        <span className="text-xs text-muted-foreground">Created</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk">{formatDate(selectedProfile.createdAt)}</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-hermes-bronze" />
                        <span className="text-xs text-muted-foreground">Modified</span>
                      </div>
                      <span className="text-xs text-hermes-cornsilk">{formatDate(selectedProfile.lastModified)}</span>
                    </div>
                  </div>

                  {/* System Prompt preview */}
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">System Prompt</label>
                    <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border text-xs text-muted-foreground/80 leading-relaxed">
                      {selectedProfile.config.systemPrompt}
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="flex flex-wrap gap-2">
                    {!selectedProfile.isActive && (
                      <Button
                        size="sm"
                        onClick={() => {
                          switchProfile(selectedProfile.id)
                          setDetailOpen(false)
                        }}
                        disabled={switchingProfile}
                        className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8"
                      >
                        Switch to Profile
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => duplicateProfile(selectedProfile)}
                      className="border-hermes-border text-hermes-teal hover:text-hermes-gold hover:border-hermes-bronze/30 h-8"
                    >
                      <Copy className="w-3.5 h-3.5 mr-1" /> Duplicate
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => exportProfile(selectedProfile)}
                      className="border-hermes-border text-hermes-teal hover:text-hermes-gold hover:border-hermes-bronze/30 h-8"
                    >
                      <Download className="w-3.5 h-3.5 mr-1" /> Export
                    </Button>
                    {!selectedProfile.isActive && profiles.length > 1 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setDeleteTarget(selectedProfile)
                          setDeleteAlertOpen(true)
                          setDetailOpen(false)
                        }}
                        className="border-hermes-border text-hermes-error hover:bg-hermes-error/10 h-8"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                      </Button>
                    )}
                  </div>
                </TabsContent>

                {/* Config Tab */}
                <TabsContent value="config" className="flex-1 overflow-y-auto custom-scrollbar mt-3 space-y-3">
                  {editingConfig && (
                    <>
                      {configFields.map((field) => (
                        <div
                          key={field.key}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-hermes-bg border border-hermes-border gap-3"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
                            {field.icon}
                            <span className="text-xs text-muted-foreground whitespace-nowrap">{field.label}</span>
                          </div>
                          {field.type === 'toggle' ? (
                            <Switch
                              checked={editingConfig[field.key] as boolean}
                              onCheckedChange={(val) =>
                                setEditingConfig((prev) => prev ? { ...prev, [field.key]: val } : prev)
                              }
                              className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                            />
                          ) : field.key === 'apiEndpoint' ? (
                            <div className="flex items-center gap-1.5 flex-1 min-w-0 max-w-[200px]">
                              <Input
                                type={showApiEndpoint ? 'text' : 'password'}
                                value={editingConfig[field.key] as string}
                                onChange={(e) =>
                                  setEditingConfig((prev) => prev ? { ...prev, [field.key]: e.target.value } : prev)
                                }
                                className="bg-hermes-surface border-hermes-border text-hermes-cornsilk text-xs h-7 placeholder:text-gray-400"
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setShowApiEndpoint(!showApiEndpoint)}
                                className="h-7 w-7 p-0 text-muted-foreground hover:text-hermes-gold flex-shrink-0"
                              >
                                {showApiEndpoint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </Button>
                            </div>
                          ) : (
                            <Input
                              type={field.type}
                              value={editingConfig[field.key] as string | number}
                              onChange={(e) => {
                                const val = field.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value
                                setEditingConfig((prev) => prev ? { ...prev, [field.key]: val } : prev)
                              }}
                              min={field.min}
                              max={field.max}
                              step={field.step}
                              className="bg-hermes-surface border-hermes-border text-hermes-cornsilk text-xs h-7 w-24 text-right placeholder:text-gray-400"
                            />
                          )}
                        </div>
                      ))}

                      {/* System Prompt */}
                      <div>
                        <label className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-hermes-bronze" />
                          System Prompt
                        </label>
                        <Textarea
                          value={editingConfig.systemPrompt}
                          onChange={(e) =>
                            setEditingConfig((prev) => prev ? { ...prev, systemPrompt: e.target.value } : prev)
                          }
                          className="bg-hermes-bg border-hermes-border text-hermes-cornsilk resize-none text-xs placeholder:text-gray-400"
                          rows={4}
                          placeholder="Enter system prompt..."
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingConfig({ ...selectedProfile.config })}
                          className="border-hermes-border text-muted-foreground hover:text-hermes-cornsilk h-8"
                        >
                          Reset
                        </Button>
                        <Button
                          size="sm"
                          onClick={saveConfig}
                          className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8"
                        >
                          <Check className="w-3.5 h-3.5 mr-1" /> Save Config
                        </Button>
                      </div>
                    </>
                  )}
                </TabsContent>

                {/* Isolation Tab */}
                <TabsContent value="isolation" className="flex-1 overflow-y-auto custom-scrollbar mt-3 space-y-3">
                  <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                    <div className="flex items-center gap-2 mb-3">
                      <Lock className="w-4 h-4 text-hermes-teal" />
                      <span className="text-sm font-medium text-hermes-cornsilk">Isolation Status</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Settings className="w-4 h-4 text-hermes-teal" />
                          <div>
                            <span className="text-xs text-hermes-cornsilk">Config Isolation</span>
                            <p className="text-[10px] text-muted-foreground">Separate provider and model settings</p>
                          </div>
                        </div>
                        <Badge
                          className={
                            selectedProfile.hasIsolatedConfig
                              ? 'bg-hermes-teal/15 text-hermes-teal border border-hermes-teal/30 text-[10px]'
                              : 'bg-hermes-border/30 text-muted-foreground border border-hermes-border text-[10px]'
                          }
                        >
                          {selectedProfile.hasIsolatedConfig ? 'Isolated' : 'Shared'}
                        </Badge>
                      </div>
                      <Separator className="bg-hermes-border" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-hermes-teal" />
                          <div>
                            <span className="text-xs text-hermes-cornsilk">Skills Isolation</span>
                            <p className="text-[10px] text-muted-foreground">Separate installed skills list</p>
                          </div>
                        </div>
                        <Badge
                          className={
                            selectedProfile.hasIsolatedSkills
                              ? 'bg-hermes-teal/15 text-hermes-teal border border-hermes-teal/30 text-[10px]'
                              : 'bg-hermes-border/30 text-muted-foreground border border-hermes-border text-[10px]'
                          }
                        >
                          {selectedProfile.hasIsolatedSkills ? 'Isolated' : 'Shared'}
                        </Badge>
                      </div>
                      <Separator className="bg-hermes-border" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-hermes-teal" />
                          <div>
                            <span className="text-xs text-hermes-cornsilk">Sessions Isolation</span>
                            <p className="text-[10px] text-muted-foreground">Separate chat sessions</p>
                          </div>
                        </div>
                        <Badge
                          className={
                            selectedProfile.hasIsolatedSessions
                              ? 'bg-hermes-teal/15 text-hermes-teal border border-hermes-teal/30 text-[10px]'
                              : 'bg-hermes-border/30 text-muted-foreground border border-hermes-border text-[10px]'
                          }
                        >
                          {selectedProfile.hasIsolatedSessions ? 'Isolated' : 'Shared'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Isolation summary */}
                  <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                    <div className="text-xs text-muted-foreground mb-2">Isolation Summary</div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 rounded-md bg-hermes-surface border border-hermes-border">
                        <div className={`text-lg font-bold ${selectedProfile.hasIsolatedConfig ? 'text-hermes-teal' : 'text-muted-foreground'}`}>
                          {selectedProfile.hasIsolatedConfig ? <Check className="w-5 h-5" /> : '—'}
                        </div>
                        <div className="text-[10px] text-muted-foreground">Config</div>
                      </div>
                      <div className="text-center p-2 rounded-md bg-hermes-surface border border-hermes-border">
                        <div className={`text-lg font-bold ${selectedProfile.hasIsolatedSkills ? 'text-hermes-teal' : 'text-muted-foreground'}`}>
                          {selectedProfile.hasIsolatedSkills ? <Check className="w-5 h-5" /> : '—'}
                        </div>
                        <div className="text-[10px] text-muted-foreground">Skills</div>
                      </div>
                      <div className="text-center p-2 rounded-md bg-hermes-surface border border-hermes-border">
                        <div className={`text-lg font-bold ${selectedProfile.hasIsolatedSessions ? 'text-hermes-teal' : 'text-muted-foreground'}`}>
                          {selectedProfile.hasIsolatedSessions ? <Check className="w-5 h-5" /> : '—'}
                        </div>
                        <div className="text-[10px] text-muted-foreground">Sessions</div>
                      </div>
                    </div>
                  </div>

                  {/* Toggle isolation (would need real backend) */}
                  <div className="p-3 rounded-lg bg-hermes-bg border border-hermes-border">
                    <div className="text-xs text-muted-foreground mb-2">Toggle Isolation</div>
                    <div className="space-y-2">
                      {(
                        [
                          { key: 'hasIsolatedConfig' as const, label: 'Config', icon: <Settings className="w-3.5 h-3.5 text-hermes-teal" /> },
                          { key: 'hasIsolatedSkills' as const, label: 'Skills', icon: <Sparkles className="w-3.5 h-3.5 text-hermes-teal" /> },
                          { key: 'hasIsolatedSessions' as const, label: 'Sessions', icon: <MessageSquare className="w-3.5 h-3.5 text-hermes-teal" /> },
                        ] as const
                      ).map((item) => (
                        <div key={item.key} className="flex items-center justify-between p-2 rounded-md bg-hermes-surface border border-hermes-border">
                          <div className="flex items-center gap-2">
                            {item.icon}
                            <span className="text-xs text-hermes-cornsilk">{item.label}</span>
                          </div>
                          <Switch
                            checked={selectedProfile[item.key]}
                            onCheckedChange={(val) => {
                              setProfiles((prev) =>
                                prev.map((p) =>
                                  p.id === selectedProfile.id
                                    ? { ...p, [item.key]: val, lastModified: new Date().toISOString() }
                                    : p
                                )
                              )
                              setSelectedProfile((prev) =>
                                prev ? { ...prev, [item.key]: val, lastModified: new Date().toISOString() } : prev
                              )
                              toast.success('Isolation Updated', {
                                description: `${item.label} isolation ${val ? 'enabled' : 'disabled'}.`,
                              })
                            }}
                            className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* --- Delete Confirmation AlertDialog --- */}
      <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
        <AlertDialogContent className="bg-hermes-surface border-hermes-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-hermes-gold">Delete Profile</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground/80">
              Are you sure you want to delete <span className="text-hermes-gold font-semibold">{deleteTarget?.name}</span>?
              This action cannot be undone. All isolated settings, skills, and sessions for this profile will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-hermes-border text-muted-foreground hover:text-hermes-cornsilk">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) {
                  deleteProfile(deleteTarget.id)
                  setDeleteTarget(null)
                }
              }}
              className="bg-hermes-error hover:bg-hermes-error/90 text-white font-semibold"
            >
              Delete Profile
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

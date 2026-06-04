'use client'

import { useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'

interface Profile {
  id: string
  name: string
  isActive: boolean
  description: string
  hasIsolatedConfig: boolean
  hasIsolatedSkills: boolean
  hasIsolatedSessions: boolean
}

const MOCK_PROFILES: Profile[] = [
  {
    id: '1', name: 'Default', isActive: true,
    description: 'Default profile with full access to all features',
    hasIsolatedConfig: false, hasIsolatedSkills: false, hasIsolatedSessions: false,
  },
  {
    id: '2', name: 'Work', isActive: false,
    description: 'Work profile with isolated sessions and custom tools',
    hasIsolatedConfig: true, hasIsolatedSkills: true, hasIsolatedSessions: true,
  },
  {
    id: '3', name: 'Research', isActive: false,
    description: 'Research-focused profile with web search and analysis tools',
    hasIsolatedConfig: true, hasIsolatedSkills: false, hasIsolatedSessions: true,
  },
]

export function ProfilesPanel() {
  const [profiles, setProfiles] = useState<Profile[]>(MOCK_PROFILES)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newProfileName, setNewProfileName] = useState('')
  const [newProfileDesc, setNewProfileDesc] = useState('')
  const [newIsolatedConfig, setNewIsolatedConfig] = useState(false)
  const [newIsolatedSkills, setNewIsolatedSkills] = useState(false)
  const [newIsolatedSessions, setNewIsolatedSessions] = useState(false)
  const [switchingProfile, setSwitchingProfile] = useState(false)
  const [switchingTo, setSwitchingTo] = useState<string | null>(null)

  const switchProfile = (id: string) => {
    setSwitchingProfile(true)
    setSwitchingTo(id)

    // Simulate a brief loading state
    setTimeout(() => {
      setProfiles((prev) =>
        prev.map((p) => ({ ...p, isActive: p.id === id }))
      )
      setSwitchingProfile(false)
      setSwitchingTo(null)
      toast.success('Profile Switched', { description: `Now using ${profiles.find((p) => p.id === id)?.name} profile.` })
    }, 800)
  }

  const deleteProfile = (id: string) => {
    if (profiles.length <= 1) return
    setProfiles((prev) => {
      const filtered = prev.filter((p) => p.id !== id)
      if (filtered.every((p) => !p.isActive) && filtered.length > 0) {
        filtered[0].isActive = true
      }
      return filtered
    })
  }

  const addProfile = () => {
    if (!newProfileName.trim()) return
    const newProfile: Profile = {
      id: `profile-${Date.now()}`,
      name: newProfileName.trim(),
      isActive: false,
      description: newProfileDesc.trim() || 'Custom profile',
      hasIsolatedConfig: newIsolatedConfig,
      hasIsolatedSkills: newIsolatedSkills,
      hasIsolatedSessions: newIsolatedSessions,
    }
    setProfiles((prev) => [...prev, newProfile])
    setNewProfileName('')
    setNewProfileDesc('')
    setNewIsolatedConfig(false)
    setNewIsolatedSkills(false)
    setNewIsolatedSessions(false)
    setDialogOpen(false)
  }

  return (
    <div className="h-full flex flex-col p-4 relative">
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

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Profiles</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <Button size="sm" className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8" onClick={() => setDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-1" /> New Profile
          </Button>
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
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Description</label>
                <Textarea
                  value={newProfileDesc}
                  onChange={(e) => setNewProfileDesc(e.target.value)}
                  placeholder="What is this profile for?"
                  className="bg-hermes-bg border-hermes-border text-hermes-cornsilk resize-none"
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
              <Button onClick={addProfile} className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold">
                Create Profile
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
        {profiles.map((profile) => (
          <motion.div
            key={profile.id}
            layout
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className={`bg-hermes-surface border-hermes-border hover:border-hermes-bronze/30 transition-colors ${profile.isActive ? 'ring-1 ring-hermes-gold/30' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      profile.isActive
                        ? 'bg-hermes-gold/20 border border-hermes-gold/40'
                        : switchingTo === profile.id
                        ? 'bg-hermes-gold/10 border border-hermes-gold/20'
                        : 'bg-hermes-bg border border-hermes-border'
                    }`}>
                      <UserCog className={`w-5 h-5 transition-colors duration-300 ${profile.isActive ? 'text-hermes-gold' : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <CardTitle className="text-sm text-hermes-gold">{profile.name}</CardTitle>
                      <CardDescription className="text-[10px]">{profile.description}</CardDescription>
                    </div>
                  </div>
                  <AnimatePresence mode="wait">
                    {profile.isActive ? (
                      <motion.div
                        key="active"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      >
                        <Badge className="bg-hermes-gold/20 text-hermes-gold border-hermes-gold/30 text-[10px]">
                          <Check className="w-3 h-3 mr-0.5" /> Active
                        </Badge>
                      </motion.div>
                    ) : switchingTo === profile.id ? (
                      <motion.div
                        key="switching"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <Loader2 className="w-4 h-4 text-hermes-gold animate-spin" />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {profile.hasIsolatedConfig && (
                    <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                      <Settings className="w-3 h-3 mr-0.5" /> Isolated Config
                    </Badge>
                  )}
                  {profile.hasIsolatedSkills && (
                    <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                      <Sparkles className="w-3 h-3 mr-0.5" /> Isolated Skills
                    </Badge>
                  )}
                  {profile.hasIsolatedSessions && (
                    <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                      <MessageSquare className="w-3 h-3 mr-0.5" /> Isolated Sessions
                    </Badge>
                  )}
                  {!profile.hasIsolatedConfig && !profile.hasIsolatedSkills && !profile.hasIsolatedSessions && (
                    <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">
                      <Shield className="w-3 h-3 mr-0.5" /> Shared Resources
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!profile.isActive && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => switchProfile(profile.id)}
                      disabled={switchingProfile}
                      className="h-7 text-xs border-hermes-border text-muted-foreground hover:text-hermes-gold"
                    >
                      Switch to Profile
                    </Button>
                  )}
                  {!profile.isActive && profiles.length > 1 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteProfile(profile.id)}
                      className="h-7 text-xs text-muted-foreground hover:text-hermes-error"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

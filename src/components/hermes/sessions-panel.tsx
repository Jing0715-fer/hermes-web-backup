'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  Trash2,
  MessageSquare,
  Clock,
  MoreHorizontal,
  Pencil,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export function SessionsPanel() {
  const { sessions, activeSessionId, setActiveSession, deleteSession, addSession, selectedModel } = useAppStore()
  const [search, setSearch] = useState('')

  const filtered = sessions.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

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

  const formatTime = (ts: number) => {
    const d = new Date(ts)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return d.toLocaleDateString()
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Sessions</h2>
        <Button
          onClick={handleNewSession}
          size="sm"
          className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold h-8"
        >
          <Plus className="w-4 h-4 mr-1" /> New
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search sessions..."
          className="pl-9 bg-hermes-bg border-hermes-border focus:border-hermes-bronze text-hermes-cornsilk placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
        <AnimatePresence>
          {filtered.map((session) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onClick={() => setActiveSession(session.id)}
              className={`
                group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors border
                ${activeSessionId === session.id
                  ? 'bg-hermes-surface border-hermes-bronze/40 shadow-sm'
                  : 'border-transparent hover:bg-hermes-surface/50 hover:border-hermes-border'
                }
              `}
            >
              <MessageSquare className={`w-5 h-5 mt-0.5 flex-shrink-0 ${activeSessionId === session.id ? 'text-hermes-gold' : 'text-muted-foreground'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium truncate ${activeSessionId === session.id ? 'text-hermes-gold' : 'text-hermes-cornsilk'}`}>
                    {session.name}
                  </span>
                  <AlertDialog>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-hermes-cornsilk"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-hermes-surface border-hermes-border">
                        <DropdownMenuItem className="text-hermes-cornsilk focus:text-hermes-gold">
                          <Pencil className="w-4 h-4 mr-2" /> Rename
                        </DropdownMenuItem>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem className="text-hermes-error focus:text-hermes-error" onSelect={(e) => e.preventDefault()}>
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <AlertDialogContent className="bg-hermes-surface border-hermes-border">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-hermes-gold">Delete Session</AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground">
                          Are you sure you want to delete &quot;{session.name}&quot;? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteSession(session.id)}
                          className="bg-hermes-error text-white hover:bg-hermes-error/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">
                    {session.messageCount} msgs
                  </Badge>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {formatTime(session.updatedAt)}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-8">
            No sessions found
          </div>
        )}
      </div>
    </div>
  )
}

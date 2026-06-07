'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X, Check, AlertTriangle, Info, Zap, Clock, Users, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  category: 'cron' | 'agent' | 'system' | 'skill' | 'chat'
  timestamp: number
  read: boolean
  action?: string
}

const NOTIFICATION_ICONS: Record<string, React.ElementType> = {
  cron: Clock,
  agent: Users,
  system: Info,
  skill: Sparkles,
  chat: Zap,
}

const NOTIFICATION_COLORS: Record<string, string> = {
  info: 'text-hermes-teal',
  success: 'text-hermes-success',
  warning: 'text-hermes-warning',
  error: 'text-hermes-error',
}

// Simulated notifications for demo
const INITIAL_NOTIFICATIONS: Notification[] = []

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)

  // Load real notifications from API
  useEffect(() => {
    let cancelled = false
    const loadNotifications = () => {
      fetch('/api/notifications')
        .then((r) => r.json())
        .then((data) => {
          if (cancelled) return
          const apiNotifs = (data.notifications || []).map((n: any) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type || 'info',
            category: n.category || 'system',
            timestamp: n.timestamp || Date.now(),
            read: false,
          }))
          setNotifications(prev => {
            // Merge: keep existing read status
            const existingIds = new Set(prev.map(p => p.id))
            const newOnes = apiNotifs.filter((n: Notification) => !existingIds.has(n.id))
            return [...newOnes, ...prev].sort((a, b) => b.timestamp - a.timestamp).slice(0, 50)
          })
        })
        .catch(() => { /* ignore */ })
    }

    loadNotifications()
    // Refresh every 60 seconds
    const interval = setInterval(loadNotifications, 60000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const clearNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold h-8 w-8 p-0 relative">
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-hermes-error text-[9px] text-white flex items-center justify-center font-bold animate-pulse">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 bg-hermes-surface border-hermes-border p-0 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-hermes-border">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-hermes-gold">Notifications</h3>
            {unreadCount > 0 && (
              <Badge className="bg-hermes-error/20 text-hermes-error border-hermes-error/30 text-[10px] h-5">
                {unreadCount} new
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-muted-foreground hover:text-hermes-gold h-7 text-[10px] px-2"
              >
                <Check className="w-3 h-3 mr-1" />
                Mark all read
              </Button>
            )}
            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="text-muted-foreground hover:text-hermes-error h-7 text-[10px] px-2"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>

        {/* Notification list */}
        <ScrollArea className="max-h-80">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2">
              <Bell className="w-8 h-8 text-hermes-border" />
              <p className="text-xs text-muted-foreground">No notifications</p>
            </div>
          ) : (
            <div className="py-1">
              <AnimatePresence>
                {notifications.map((notification) => {
                  const Icon = NOTIFICATION_ICONS[notification.category] || Info
                  const colorClass = NOTIFICATION_COLORS[notification.type]

                  return (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className={`px-4 py-3 hover:bg-hermes-surface/80 transition-colors cursor-pointer ${!notification.read ? 'bg-hermes-gold/5' : ''}`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          notification.type === 'success' ? 'bg-hermes-success/10 border border-hermes-success/30' :
                          notification.type === 'warning' ? 'bg-hermes-warning/10 border border-hermes-warning/30' :
                          notification.type === 'error' ? 'bg-hermes-error/10 border border-hermes-error/30' :
                          'bg-hermes-teal/10 border border-hermes-teal/30'
                        }`}>
                          <Icon className={`w-3.5 h-3.5 ${colorClass}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-medium ${!notification.read ? 'text-hermes-cornsilk' : 'text-muted-foreground'}`}>
                              {notification.title}
                            </span>
                            {!notification.read && (
                              <span className="w-1.5 h-1.5 rounded-full bg-hermes-gold flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
                            {notification.message}
                          </p>
                          <span className="text-[9px] text-muted-foreground/60 mt-1 block">
                            {formatTime(notification.timestamp)}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            clearNotification(notification.id)
                          }}
                          className="p-1 rounded-md hover:bg-hermes-surface transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3 h-3 text-muted-foreground hover:text-hermes-cornsilk" />
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}

'use client'

import { useEffect, useState, useCallback, createContext, useContext, useRef } from 'react'
import { toast } from 'sonner'
import { Download } from 'lucide-react'

interface PWAContextType {
  isInstallable: boolean
  isInstalled: boolean
  installApp: () => Promise<void>
}

const PWAContext = createContext<PWAContextType>({
  isInstallable: false,
  isInstalled: false,
  installApp: async () => {},
})

export function usePWA() {
  return useContext(PWAContext)
}

// Check if running in standalone mode (installed PWA)
function getIsStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

export function PWARegister({ children }: { children?: React.ReactNode }) {
  const [isInstallable, setIsInstallable] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const standaloneChecked = useRef(false)

  // Register service worker and check standalone status
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Check if already installed (standalone mode) - only set once
    if (!standaloneChecked.current) {
      standaloneChecked.current = true
      if (getIsStandalone()) {
        // Use microtask to avoid synchronous setState in effect
        queueMicrotask(() => {
          setIsInstalled(true)
        })
      }
    }

    // Register service worker
    if ('serviceWorker' in navigator) {
      const registerSW = async () => {
        try {
          const registration = await navigator.serviceWorker.register('/sw.js', {
            scope: '/',
          })
          // Check for updates periodically
          const interval = setInterval(() => {
            registration.update()
          }, 60 * 60 * 1000) // Every hour
          return () => clearInterval(interval)
        } catch (error) {
          console.error('Service Worker registration failed:', error)
        }
      }
      registerSW()
    }

    // Listen for display-mode changes (e.g., when user installs the app)
    const mediaQuery = window.matchMedia('(display-mode: standalone)')
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true)
        setIsInstallable(false)
      }
    }
    mediaQuery.addEventListener('change', handleMediaChange)

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange)
    }
  }, [])

  // Listen for beforeinstallprompt
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      setDeferredPrompt(promptEvent)
      setIsInstallable(true)

      // Show a toast notification after a short delay
      setTimeout(() => {
        toast('Install Hermes Desktop', {
          description: 'Install this app on your device for quick access and offline support.',
          icon: <Download className="w-4 h-4 text-hermes-gold" />,
          duration: 8000,
          action: {
            label: 'Install',
            onClick: () => {
              promptEvent.prompt()
              promptEvent.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                  toast.success('Hermes Desktop installed successfully!')
                  setIsInstalled(true)
                  setIsInstallable(false)
                }
                setDeferredPrompt(null)
              })
            },
          },
        })
      }, 3000)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setIsInstallable(false)
      setDeferredPrompt(null)
      toast.success('Hermes Desktop has been installed!')
    }

    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const installApp = useCallback(async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const choiceResult = await deferredPrompt.userChoice
    if (choiceResult.outcome === 'accepted') {
      toast.success('Hermes Desktop installed successfully!')
      setIsInstalled(true)
      setIsInstallable(false)
    }
    setDeferredPrompt(null)
  }, [deferredPrompt])

  return (
    <PWAContext.Provider value={{ isInstallable, isInstalled, installApp }}>
      {children}
    </PWAContext.Provider>
  )
}

// Type definition for BeforeInstallPromptEvent
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Bot, Search, Clock, Brain, Command, Plus, PanelLeft, ArrowRight, ArrowLeft, X } from 'lucide-react'

const WELCOME_STORAGE_KEY = 'hermes-welcomed'

const FEATURES = [
  {
    icon: Bot,
    emoji: '🤖',
    title: 'AI Chat',
    description: 'Talk to Hermes with real-time streaming',
    color: 'text-hermes-gold',
    bgColor: 'bg-hermes-gold/10',
    borderColor: 'border-hermes-gold/20',
    iconBg: 'from-hermes-gold/20 to-hermes-bronze/20',
  },
  {
    icon: Search,
    emoji: '🔍',
    title: 'Web Search',
    description: 'Search the web from within your chat',
    color: 'text-hermes-teal',
    bgColor: 'bg-hermes-teal/10',
    borderColor: 'border-hermes-teal/20',
    iconBg: 'from-hermes-teal/20 to-hermes-success/20',
  },
  {
    icon: Clock,
    emoji: '⏰',
    title: 'Cron Tasks',
    description: 'Schedule automated tasks',
    color: 'text-hermes-warning',
    bgColor: 'bg-hermes-warning/10',
    borderColor: 'border-hermes-warning/20',
    iconBg: 'from-hermes-warning/20 to-hermes-amber/20',
  },
  {
    icon: Brain,
    emoji: '🧠',
    title: 'Memory',
    description: 'Persistent knowledge across sessions',
    color: 'text-hermes-teal',
    bgColor: 'bg-hermes-teal/10',
    borderColor: 'border-hermes-teal/20',
    iconBg: 'from-hermes-teal/20 to-hermes-gold/20',
  },
]

const SHORTCUTS = [
  { keys: ['⌘', 'K'], description: 'Open search & command palette', icon: Command },
  { keys: ['⌘', 'N'], description: 'Start a new chat session', icon: Plus },
  { keys: ['⌘', 'B'], description: 'Toggle the sidebar', icon: PanelLeft },
]

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 80 : -80,
    opacity: 0,
  }),
}

export function WelcomeScreen() {
  const [show, setShow] = useState(false)
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)

  useEffect(() => {
    // Check if user has already seen the welcome screen
    try {
      const welcomed = localStorage.getItem(WELCOME_STORAGE_KEY)
      if (!welcomed) {
        // Small delay to let the app render first
        const timer = setTimeout(() => setShow(true), 600)
        return () => clearTimeout(timer)
      }
    } catch {
      // localStorage not available
    }
  }, [])

  const handleClose = useCallback(() => {
    try {
      localStorage.setItem(WELCOME_STORAGE_KEY, 'true')
    } catch {
      // localStorage not available
    }
    setShow(false)
  }, [])

  const goNext = useCallback(() => {
    if (step < 2) {
      setDirection(1)
      setStep(step + 1)
    }
  }, [step])

  const goBack = useCallback(() => {
    if (step > 0) {
      setDirection(-1)
      setStep(step - 1)
    }
  }, [step])

  if (!show) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      {/* Backdrop blur overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={handleClose}
      />

      {/* Modal container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg mx-4 bg-hermes-surface border border-hermes-border rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Skip button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 p-1.5 rounded-lg text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-border/50 transition-colors"
          aria-label="Skip onboarding"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Step content */}
        <div className="relative overflow-hidden" style={{ minHeight: '380px' }}>
          <AnimatePresence mode="wait" custom={direction}>
            {step === 0 && (
              <StepWelcome key="welcome" direction={direction} />
            )}
            {step === 1 && (
              <StepFeatures key="features" direction={direction} />
            )}
            {step === 2 && (
              <StepGetStarted key="getstarted" direction={direction} onClose={handleClose} />
            )}
          </AnimatePresence>
        </div>

        {/* Navigation footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-hermes-border/50 bg-hermes-bg/40">
          {/* Step indicator dots */}
          <div className="flex items-center gap-2">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                onClick={() => {
                  setDirection(i > step ? 1 : -1)
                  setStep(i)
                }}
                className={`press-effect transition-all duration-300 rounded-full ${
                  i === step
                    ? 'w-6 h-2 bg-hermes-gold'
                    : 'w-2 h-2 bg-hermes-border hover:bg-hermes-border/80'
                }`}
                aria-label={`Go to step ${i + 1}`}
              />
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center gap-2">
            {step > 0 && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={goBack}
                className="press-effect flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-hermes-cornsilk hover:bg-hermes-border/50 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </motion.button>
            )}

            {step < 2 ? (
              <button
                onClick={goNext}
                className="press-effect flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-hermes-gold text-hermes-bg hover:bg-hermes-gold/90 transition-colors"
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleClose}
                className="press-effect flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-hermes-gold text-hermes-bg hover:bg-hermes-gold/90 transition-colors"
              >
                Get Started
                <Zap className="w-3.5 h-3.5" />
              </button>
            )}

            {step < 2 && (
              <button
                onClick={handleClose}
                className="press-effect px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-hermes-cornsilk transition-colors"
              >
                Skip
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── Step 0: Welcome ─── */
function StepWelcome({ direction }: { direction: number }) {
  return (
    <motion.div
      custom={direction}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center px-6 py-12 text-center"
    >
      {/* Animated logo */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-hermes-gold to-hermes-bronze flex items-center justify-center mb-6 animate-glow-pulse"
      >
        <Zap className="w-10 h-10 text-hermes-bg" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="text-3xl font-bold text-hermes-cornsilk mb-3"
      >
        Welcome to Hermes
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="text-muted-foreground text-sm leading-relaxed max-w-sm"
      >
        Your AI-powered desktop assistant. Chat, search the web, automate tasks, and build persistent knowledge — all in one place.
      </motion.p>

      {/* Decorative elements */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="flex items-center gap-3 mt-8"
      >
        <div className="h-px w-8 bg-gradient-to-r from-transparent to-hermes-border" />
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground/60">Powered by AI</span>
        <div className="h-px w-8 bg-gradient-to-l from-transparent to-hermes-border" />
      </motion.div>
    </motion.div>
  )
}

/* ─── Step 1: Features ─── */
function StepFeatures({ direction }: { direction: number }) {
  return (
    <motion.div
      custom={direction}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="px-6 py-10"
    >
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-hermes-cornsilk mb-2">What Hermes Can Do</h2>
        <p className="text-sm text-muted-foreground">Powerful features at your fingertips</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {FEATURES.map((feature, i) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.35 }}
              className={`hover-lift hover-glow press-effect group rounded-xl border ${feature.borderColor} ${feature.bgColor} p-4 cursor-default transition-colors`}
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${feature.iconBg} flex items-center justify-center mb-3`}>
                <span className="text-lg leading-none">{feature.emoji}</span>
              </div>
              <h3 className={`text-sm font-semibold ${feature.color} mb-1`}>{feature.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

/* ─── Step 2: Get Started ─── */
function StepGetStarted({ direction, onClose }: { direction: number; onClose: () => void }) {
  return (
    <motion.div
      custom={direction}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="px-6 py-10"
    >
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-hermes-cornsilk mb-2">Quick Tips</h2>
        <p className="text-sm text-muted-foreground">Keyboard shortcuts to get you moving fast</p>
      </div>

      <div className="space-y-3">
        {SHORTCUTS.map((shortcut, i) => {
          const Icon = shortcut.icon
          return (
            <motion.div
              key={shortcut.description}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.12, duration: 0.35 }}
              className="flex items-center gap-4 p-3 rounded-xl border border-hermes-border/50 bg-hermes-bg/40 hover:bg-hermes-bg/60 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-hermes-gold/10 border border-hermes-gold/20 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-hermes-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-hermes-cornsilk">{shortcut.description}</p>
              </div>
              <div className="flex items-center gap-0.5 flex-shrink-0">
                {shortcut.keys.map((key, ki) => (
                  <kbd
                    key={ki}
                    className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md bg-hermes-surface border border-hermes-border text-[11px] font-medium text-hermes-gold"
                  >
                    {key}
                  </kbd>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* CTA area */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="text-center mt-8"
      >
        <p className="text-xs text-muted-foreground/60 mb-4">
          Ready to start? Click <span className="text-hermes-gold font-medium">Get Started</span> below
        </p>
      </motion.div>
    </motion.div>
  )
}

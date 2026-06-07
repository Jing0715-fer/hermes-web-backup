'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  Send,
  Trash2,
  Settings,
  Clock,
  ChevronDown,
  ChevronUp,
  AudioWaveform,
  Radio,
  Globe,
  Ear,
  Waves,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAppStore } from '@/lib/store'

// Voice options
const VOICE_OPTIONS = [
  { id: 'alloy', name: 'Alloy', description: 'Balanced and neutral' },
  { id: 'echo', name: 'Echo', description: 'Warm and clear' },
  { id: 'fable', name: 'Fable', description: 'Expressive and storytelling' },
  { id: 'onyx', name: 'Onyx', description: 'Deep and authoritative' },
  { id: 'nova', name: 'Nova', description: 'Bright and energetic' },
  { id: 'shimmer', name: 'Shimmer', description: 'Soft and gentle' },
]

const LANGUAGE_OPTIONS = [
  { id: 'en', name: 'English', flag: 'EN' },
  { id: 'zh', name: '中文', flag: 'ZH' },
  { id: 'ja', name: '日本語', flag: 'JA' },
  { id: 'ko', name: '한국어', flag: 'KO' },
  { id: 'es', name: 'Español', flag: 'ES' },
  { id: 'fr', name: 'Français', flag: 'FR' },
  { id: 'de', name: 'Deutsch', flag: 'DE' },
  { id: 'pt', name: 'Português', flag: 'PT' },
]

interface VoiceHistoryEntry {
  id: string
  type: 'input' | 'output'
  text: string
  timestamp: number
  duration: number
  voice?: string
}

export function VoicePanel() {
  const { setActivePanel } = useAppStore()

  // Recording state
  const [isRecording, setIsRecording] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [transcribedText, setTranscribedText] = useState('')
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [recordingError, setRecordingError] = useState<string | null>(null)

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [playbackProgress, setPlaybackProgress] = useState(0)
  const [ttsText, setTtsText] = useState('')

  // Settings
  const [selectedVoice, setSelectedVoice] = useState('alloy')
  const [speed, setSpeed] = useState(1.0)
  const [volume, setVolume] = useState(80)
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [pushToTalk, setPushToTalk] = useState(false)
  const [noiseSuppression, setNoiseSuppression] = useState(true)
  const [vadSensitivity, setVadSensitivity] = useState(50)

  // Loading state
  const [isLoading, setIsLoading] = useState(true)

  // Voice stats from API
  const [voiceStats, setVoiceStats] = useState<{ inputs: number; outputs: number } | null>(null)

  // History
  const [voiceHistory, setVoiceHistory] = useState<VoiceHistoryEntry[]>([])

  // Audio refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Load voice config from API on mount
  useEffect(() => {
    let cancelled = false
    fetch('/api/voice')
      .then(res => res.ok ? res.json() : Promise.reject('Failed'))
      .then(data => {
        if (cancelled) return
        const v = data.voice
        if (v) {
          setSelectedVoice(v.voiceId || v.voiceName || '')
          setSpeed(v.speed ?? 1.0)
          setVolume(v.volume ?? 80)
          setSelectedLanguage(typeof v.language === 'string' ? v.language.slice(0, 2) : 'en')
          setNoiseSuppression(v.noiseSuppression ?? true)
        }
        setAutoSpeak(false)
        setPushToTalk(false)
        if (data.stats) {
          setVoiceStats({ inputs: data.stats.inputs, outputs: data.stats.outputs })
        }
      })
      .catch(err => {
        if (!cancelled) console.error('Failed to load voice config:', err)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
      }
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  // Start recording
  const startRecording = useCallback(async () => {
    setRecordingError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: noiseSuppression,
          noiseSuppression: noiseSuppression,
          autoGainControl: true,
        },
      })
      streamRef.current = stream
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm',
      })
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        await transcribeAudio(audioBlob)
        // Stop all tracks
        stream.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }

      mediaRecorder.start(100)
      setIsRecording(true)
      setRecordingDuration(0)

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1)
      }, 1000)
    } catch {
      setRecordingError('Microphone access denied. Please allow microphone access in your browser settings.')
    }
  }, [noiseSuppression])

  // Stop recording
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    setIsRecording(false)
  }, [])

  // Transcribe audio via ASR
  const transcribeAudio = useCallback(async (audioBlob: Blob) => {
    setIsTranscribing(true)
    try {
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')

      const response = await fetch('/api/asr', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('ASR failed')
      }

      const data = await response.json()
      const text = data.text || ''

      setTranscribedText(text)

      // Add to history
      if (text) {
        const entry: VoiceHistoryEntry = {
          id: `input-${Date.now()}`,
          type: 'input',
          text,
          timestamp: Date.now(),
          duration: recordingDuration,
        }
        setVoiceHistory(prev => [entry, ...prev])
      }
    } catch (error) {
      console.error('Transcription error:', error)
      setRecordingError('Transcription failed. Please try again.')
    } finally {
      setIsTranscribing(false)
    }
  }, [recordingDuration])

  // TTS - Generate and play audio
  const speakText = useCallback(async (text: string) => {
    if (!text.trim()) return

    setIsGenerating(true)
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: selectedVoice,
          speed,
        }),
      })

      if (!response.ok) {
        throw new Error('TTS failed')
      }

      const audioBlob = await response.blob()
      const audioUrl = URL.createObjectURL(audioBlob)

      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }

      const audio = new Audio(audioUrl)
      audio.volume = volume / 100
      audioRef.current = audio

      audio.onended = () => {
        setIsPlaying(false)
        setIsPaused(false)
        setPlaybackProgress(100)
        URL.revokeObjectURL(audioUrl)
      }

      audio.ontimeupdate = () => {
        if (audio.duration) {
          setPlaybackProgress((audio.currentTime / audio.duration) * 100)
        }
      }

      await audio.play()
      setIsPlaying(true)
      setIsPaused(false)
      setPlaybackProgress(0)

      // Add to history
      const entry: VoiceHistoryEntry = {
        id: `output-${Date.now()}`,
        type: 'output',
        text: text.substring(0, 200),
        timestamp: Date.now(),
        duration: audio.duration || 0,
        voice: selectedVoice,
      }
      setVoiceHistory(prev => [entry, ...prev])
    } catch (error) {
      console.error('TTS error:', error)
      setRecordingError('Text-to-speech failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }, [selectedVoice, speed, volume])

  // Playback controls
  const togglePlayback = useCallback(() => {
    if (!audioRef.current) return

    if (isPaused) {
      audioRef.current.play()
      setIsPaused(false)
      setIsPlaying(true)
    } else {
      audioRef.current.pause()
      setIsPaused(true)
      setIsPlaying(false)
    }
  }, [isPaused])

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    setIsPlaying(false)
    setIsPaused(false)
    setPlaybackProgress(0)
  }, [])

  // Send transcribed text to chat
  const sendToChat = useCallback(() => {
    if (!transcribedText.trim()) return
    // Dispatch event for chat panel to pick up
    document.dispatchEvent(new CustomEvent('hermes:voice-input', {
      detail: { text: transcribedText },
    }))
    setActivePanel('chat')
    setTranscribedText('')
  }, [transcribedText, setActivePanel])

  // Clear history
  const clearHistory = useCallback(() => {
    setVoiceHistory([])
  }, [])

  // Delete single history entry
  const deleteHistoryEntry = useCallback((id: string) => {
    setVoiceHistory(prev => prev.filter(e => e.id !== id))
  }, [])

  // Format duration as mm:ss
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    const diff = Date.now() - timestamp
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return `${Math.floor(diff / 86400000)}d ago`
  }

  return (
    <div className="h-full flex flex-col bg-hermes-bg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-hermes-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-hermes-gold to-hermes-bronze flex items-center justify-center">
            <Mic className="w-4 h-4 text-hermes-bg" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-hermes-cornsilk">Voice Mode</h2>
            <p className="text-[10px] text-muted-foreground">Speech recognition & synthesis</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[10px] border-hermes-teal/30 text-hermes-teal bg-hermes-teal/5"
          >
            <Radio className="w-3 h-3 mr-1" />
            {isRecording ? 'LIVE' : 'READY'}
          </Badge>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <Tabs defaultValue="input" className="h-full flex flex-col">
          <div className="px-4 pt-3 flex-shrink-0">
            <TabsList className="bg-hermes-surface border border-hermes-border w-full">
              <TabsTrigger value="input" className="flex-1 text-xs data-[state=active]:bg-hermes-gold/10 data-[state=active]:text-hermes-gold">
                <Mic className="w-3 h-3 mr-1.5" />
                Input
              </TabsTrigger>
              <TabsTrigger value="output" className="flex-1 text-xs data-[state=active]:bg-hermes-gold/10 data-[state=active]:text-hermes-gold">
                <Volume2 className="w-3 h-3 mr-1.5" />
                Output
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex-1 text-xs data-[state=active]:bg-hermes-gold/10 data-[state=active]:text-hermes-gold">
                <Settings className="w-3 h-3 mr-1.5" />
                Settings
              </TabsTrigger>
              <TabsTrigger value="history" className="flex-1 text-xs data-[state=active]:bg-hermes-gold/10 data-[state=active]:text-hermes-gold">
                <Clock className="w-3 h-3 mr-1.5" />
                History
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Input Tab */}
          <TabsContent value="input" className="flex-1 px-4 py-4 space-y-4 mt-0">
            {/* Microphone Button - Large Central */}
            <Card className="bg-hermes-surface border-hermes-border p-6 flex flex-col items-center gap-4 hover-lift hover-glow">
              <div className="relative">
                {/* Pulse rings when recording */}
                <AnimatePresence>
                  {isRecording && (
                    <>
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0.6 }}
                        animate={{ scale: 2.2, opacity: 0 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full bg-hermes-error/30"
                      />
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0.4 }}
                        animate={{ scale: 1.8, opacity: 0 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut', delay: 0.3 }}
                        className="absolute inset-0 rounded-full bg-hermes-error/20"
                      />
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0.3 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
                        className="absolute inset-0 rounded-full bg-hermes-error/10"
                      />
                    </>
                  )}
                </AnimatePresence>

                <motion.button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`
                    relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 press-effect
                    ${isRecording
                      ? 'bg-hermes-error hover:bg-red-600 shadow-lg shadow-red-500/30'
                      : 'bg-hermes-gold hover:bg-hermes-amber shadow-lg shadow-hermes-gold/20'
                    }
                  `}
                  whileTap={{ scale: 0.93 }}
                >
                  {isRecording ? (
                    <Square className="w-6 h-6 text-white" fill="white" />
                  ) : (
                    <Mic className="w-6 h-6 text-hermes-bg" />
                  )}
                </motion.button>
              </div>

              {/* Recording indicator */}
              <div className="text-center">
                {isRecording ? (
                  <div className="flex items-center gap-2">
                    <motion.div
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="w-2 h-2 rounded-full bg-hermes-error"
                    />
                    <span className="text-sm font-mono text-hermes-error">
                      {formatDuration(recordingDuration)}
                    </span>
                    <span className="text-xs text-muted-foreground">Recording...</span>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {pushToTalk ? 'Hold to talk' : 'Tap to start recording'}
                  </span>
                )}
              </div>

              {/* Waveform visualization when recording */}
              <AnimatePresence>
                {isRecording && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-0.5"
                  >
                    {Array.from({ length: 20 }).map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{
                          height: [4, Math.random() * 24 + 8, 4],
                        }}
                        transition={{
                          duration: 0.4 + Math.random() * 0.3,
                          repeat: Infinity,
                          repeatType: 'reverse',
                          delay: i * 0.05,
                        }}
                        className="w-1 rounded-full bg-hermes-gold/70"
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>

            {/* Error message */}
            <AnimatePresence>
              {recordingError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 p-3 rounded-lg bg-hermes-error/10 border border-hermes-error/30"
                >
                  <AlertCircle className="w-4 h-4 text-hermes-error flex-shrink-0" />
                  <span className="text-xs text-hermes-error">{recordingError}</span>
                  <button onClick={() => setRecordingError(null)} className="ml-auto">
                    <X className="w-3 h-3 text-hermes-error/50 hover:text-hermes-error" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Transcribing indicator */}
            <AnimatePresence>
              {isTranscribing && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 p-3 rounded-lg bg-hermes-teal/10 border border-hermes-teal/30"
                >
                  <Loader2 className="w-4 h-4 text-hermes-teal animate-spin" />
                  <span className="text-xs text-hermes-teal">Transcribing audio...</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Transcribed text */}
            {transcribedText && (
              <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Ear className="w-3.5 h-3.5 text-hermes-teal" />
                    <span className="text-xs font-medium text-hermes-teal">Transcribed Text</span>
                  </div>
                  <button onClick={() => setTranscribedText('')} className="text-muted-foreground hover:text-hermes-cornsilk">
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-sm text-hermes-cornsilk mb-3">{transcribedText}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={sendToChat}
                    className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg text-xs h-7"
                  >
                    <Send className="w-3 h-3 mr-1" />
                    Send to Chat
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => speakText(transcribedText)}
                    className="border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface text-xs h-7"
                  >
                    <Volume2 className="w-3 h-3 mr-1" />
                    Read Aloud
                  </Button>
                </div>
              </Card>
            )}

            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-3">
              <Card className="bg-hermes-surface border-hermes-border p-3 text-center hover-lift hover-glow">
                <Mic className="w-4 h-4 mx-auto text-hermes-gold mb-1" />
                <div className="text-xs text-muted-foreground">Inputs</div>
                <div className="text-sm font-bold text-hermes-cornsilk">
                  {voiceStats ? voiceStats.inputs : voiceHistory.filter(h => h.type === 'input').length}
                </div>
              </Card>
              <Card className="bg-hermes-surface border-hermes-border p-3 text-center hover-lift hover-glow">
                <Volume2 className="w-4 h-4 mx-auto text-hermes-teal mb-1" />
                <div className="text-xs text-muted-foreground">Outputs</div>
                <div className="text-sm font-bold text-hermes-cornsilk">
                  {voiceStats ? voiceStats.outputs : voiceHistory.filter(h => h.type === 'output').length}
                </div>
              </Card>
              <Card className="bg-hermes-surface border-hermes-border p-3 text-center hover-lift hover-glow">
                <Clock className="w-4 h-4 mx-auto text-hermes-amber mb-1" />
                <div className="text-xs text-muted-foreground">Total</div>
                <div className="text-sm font-bold text-hermes-cornsilk">
                  {Math.round(voiceHistory.reduce((acc, h) => acc + h.duration, 0))}s
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Output Tab */}
          <TabsContent value="output" className="flex-1 px-4 py-4 space-y-4 mt-0">
            {/* Voice Selection */}
            <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
              <div className="flex items-center gap-2 mb-3">
                <AudioWaveform className="w-4 h-4 text-hermes-gold" />
                <span className="text-sm font-medium text-hermes-cornsilk">Voice Selection</span>
              </div>
              <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-hermes-surface border-hermes-border">
                  {VOICE_OPTIONS.map(voice => (
                    <SelectItem key={voice.id} value={voice.id} className="text-hermes-cornsilk focus:bg-hermes-gold/10 focus:text-hermes-gold">
                      <div className="flex flex-col">
                        <span className="font-medium">{voice.name}</span>
                        <span className="text-[10px] text-muted-foreground">{voice.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Voice preview chips */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {VOICE_OPTIONS.map(voice => (
                  <button
                    key={voice.id}
                    onClick={() => setSelectedVoice(voice.id)}
                    className={`
                      px-2 py-1 rounded-md text-[10px] font-medium transition-all duration-150 press-effect
                      ${selectedVoice === voice.id
                        ? 'bg-hermes-gold/20 text-hermes-gold border border-hermes-gold/30'
                        : 'bg-hermes-bg text-muted-foreground border border-hermes-border hover:text-hermes-cornsilk hover:border-hermes-border'
                      }
                    `}
                  >
                    {voice.name}
                  </button>
                ))}
              </div>
            </Card>

            {/* Speed & Volume Controls */}
            <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
              {/* Speed */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs text-hermes-cornsilk flex items-center gap-1.5">
                    <Waves className="w-3 h-3 text-hermes-teal" />
                    Speed
                  </Label>
                  <span className="text-xs font-mono text-hermes-teal">{speed.toFixed(1)}x</span>
                </div>
                <Slider
                  value={[speed * 100]}
                  onValueChange={([v]) => setSpeed(v / 100)}
                  min={50}
                  max={200}
                  step={10}
                  className="[&_[data-slot=slider-track]]:bg-hermes-border [&_[data-slot=slider-range]]:bg-hermes-teal [&_[data-slot=slider-thumb]]:bg-hermes-teal [&_[data-slot=slider-thumb]]:border-hermes-teal"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[9px] text-muted-foreground">0.5x</span>
                  <span className="text-[9px] text-muted-foreground">1.0x</span>
                  <span className="text-[9px] text-muted-foreground">2.0x</span>
                </div>
              </div>

              {/* Volume */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs text-hermes-cornsilk flex items-center gap-1.5">
                    {volume === 0 ? <VolumeX className="w-3 h-3 text-muted-foreground" /> : <Volume2 className="w-3 h-3 text-hermes-gold" />}
                    Volume
                  </Label>
                  <span className="text-xs font-mono text-hermes-gold">{volume}%</span>
                </div>
                <Slider
                  value={[volume]}
                  onValueChange={([v]) => setVolume(v)}
                  min={0}
                  max={100}
                  step={5}
                  className="[&_[data-slot=slider-track]]:bg-hermes-border [&_[data-slot=slider-range]]:bg-hermes-gold [&_[data-slot=slider-thumb]]:bg-hermes-gold [&_[data-slot=slider-thumb]]:border-hermes-gold"
                />
              </div>
            </Card>

            {/* TTS Text Input */}
            <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
              <div className="flex items-center gap-2 mb-3">
                <Volume2 className="w-4 h-4 text-hermes-gold" />
                <span className="text-sm font-medium text-hermes-cornsilk">Text to Speech</span>
              </div>
              <textarea
                value={ttsText}
                onChange={(e) => setTtsText(e.target.value)}
                placeholder="Enter text to read aloud..."
                className="w-full h-20 rounded-lg bg-hermes-bg border border-hermes-border text-hermes-cornsilk placeholder:text-muted-foreground text-sm p-3 resize-none focus:border-hermes-gold/50 focus:outline-none transition-colors"
              />
              <div className="flex gap-2 mt-3">
                <Button
                  onClick={() => speakText(ttsText)}
                  disabled={!ttsText.trim() || isGenerating}
                  className="bg-hermes-gold hover:bg-hermes-amber text-hermes-bg text-xs h-8 flex-1"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 mr-1" />
                      Speak
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setTtsText('')}
                  className="border-hermes-border text-muted-foreground hover:text-hermes-cornsilk text-xs h-8"
                >
                  Clear
                </Button>
              </div>
            </Card>

            {/* Playback Controls */}
            {(isPlaying || isPaused) && (
              <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
                <div className="flex items-center gap-2 mb-3">
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <Radio className="w-4 h-4 text-hermes-teal" />
                  </motion.div>
                  <span className="text-sm font-medium text-hermes-teal">Now Playing</span>
                </div>

                {/* Waveform animation */}
                <div className="flex items-center gap-0.5 mb-3 h-6 justify-center">
                  {Array.from({ length: 30 }).map((_, i) => (
                    <motion.div
                      key={`play-${i}`}
                      animate={{
                        height: [4, isPlaying ? Math.random() * 20 + 6 : 4, 4],
                      }}
                      transition={{
                        duration: 0.3 + Math.random() * 0.4,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        delay: i * 0.03,
                      }}
                      className="w-0.5 rounded-full bg-hermes-teal/60"
                    />
                  ))}
                </div>

                {/* Progress bar */}
                <div className="w-full h-1 bg-hermes-border rounded-full mb-3 overflow-hidden">
                  <motion.div
                    className="h-full bg-hermes-teal rounded-full"
                    style={{ width: `${playbackProgress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={togglePlayback}
                    className="border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface h-8 w-8 p-0"
                  >
                    {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={stopPlayback}
                    className="border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface h-8 w-8 p-0"
                  >
                    <Square className="w-3 h-3" />
                  </Button>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="flex-1 px-4 py-4 space-y-4 mt-0">
            {/* Language */}
            <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
              <div className="flex items-center gap-2 mb-3">
                <Globe className="w-4 h-4 text-hermes-gold" />
                <span className="text-sm font-medium text-hermes-cornsilk">Language</span>
              </div>
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="bg-hermes-bg border-hermes-border text-hermes-cornsilk">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-hermes-surface border-hermes-border">
                  {LANGUAGE_OPTIONS.map(lang => (
                    <SelectItem key={lang.id} value={lang.id} className="text-hermes-cornsilk focus:bg-hermes-gold/10 focus:text-hermes-gold">
                      <span className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-muted-foreground bg-hermes-bg border border-hermes-border rounded px-1.5 py-0.5">{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Card>

            {/* Audio Settings */}
            <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-4 h-4 text-hermes-gold" />
                <span className="text-sm font-medium text-hermes-cornsilk">Audio Settings</span>
              </div>

              <div className="space-y-4">
                {/* Auto-speak */}
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs text-hermes-cornsilk">Auto-speak Responses</Label>
                    <p className="text-[10px] text-muted-foreground">Automatically read AI responses aloud</p>
                  </div>
                  <Switch
                    checked={autoSpeak}
                    onCheckedChange={setAutoSpeak}
                    className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                  />
                </div>

                <Separator className="bg-hermes-border" />

                {/* Push-to-talk */}
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs text-hermes-cornsilk">Push-to-Talk Mode</Label>
                    <p className="text-[10px] text-muted-foreground">Hold button to record, release to stop</p>
                  </div>
                  <Switch
                    checked={pushToTalk}
                    onCheckedChange={setPushToTalk}
                    className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                  />
                </div>

                <Separator className="bg-hermes-border" />

                {/* Noise suppression */}
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs text-hermes-cornsilk">Noise Suppression</Label>
                    <p className="text-[10px] text-muted-foreground">Reduce background noise during recording</p>
                  </div>
                  <Switch
                    checked={noiseSuppression}
                    onCheckedChange={setNoiseSuppression}
                    className="data-[state=checked]:bg-hermes-gold data-[state=unchecked]:bg-hermes-border"
                  />
                </div>
              </div>
            </Card>

            {/* VAD Sensitivity */}
            <Card className="bg-hermes-surface border-hermes-border p-4 hover-lift hover-glow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-hermes-teal" />
                  <span className="text-sm font-medium text-hermes-cornsilk">VAD Sensitivity</span>
                </div>
                <span className="text-xs font-mono text-hermes-teal">{vadSensitivity}%</span>
              </div>
              <Slider
                value={[vadSensitivity]}
                onValueChange={([v]) => setVadSensitivity(v)}
                min={0}
                max={100}
                step={5}
                className="[&_[data-slot=slider-track]]:bg-hermes-border [&_[data-slot=slider-range]]:bg-hermes-teal [&_[data-slot=slider-thumb]]:bg-hermes-teal [&_[data-slot=slider-thumb]]:border-hermes-teal"
              />
              <div className="flex justify-between mt-1">
                <span className="text-[9px] text-muted-foreground">Low</span>
                <span className="text-[9px] text-muted-foreground">Medium</span>
                <span className="text-[9px] text-muted-foreground">High</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                Controls how sensitive voice activity detection is. Higher values detect quieter speech.
              </p>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="flex-1 px-4 py-4 space-y-3 mt-0">
            {/* History header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-hermes-gold" />
                <span className="text-sm font-medium text-hermes-cornsilk">Voice History</span>
                <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">
                  {voiceHistory.length}
                </Badge>
              </div>
              {voiceHistory.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearHistory}
                  className="text-xs text-hermes-error hover:text-red-400 hover:bg-hermes-error/10 h-6"
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Clear All
                </Button>
              )}
            </div>

            {/* History list */}
            <ScrollArea className="max-h-[calc(100vh-320px)]">
              {voiceHistory.length === 0 ? (
                <Card className="bg-hermes-surface border-hermes-border p-8 text-center">
                  <AudioWaveform className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">No voice history yet</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Start recording or generating speech to see entries here</p>
                </Card>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {voiceHistory.map((entry) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Card className="bg-hermes-surface border-hermes-border p-3 hover-lift hover-glow group">
                          <div className="flex items-start gap-3">
                            {/* Type icon */}
                            <div className={`
                              w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                              ${entry.type === 'input'
                                ? 'bg-hermes-gold/10 border border-hermes-gold/20'
                                : 'bg-hermes-teal/10 border border-hermes-teal/20'
                              }
                            `}>
                              {entry.type === 'input' ? (
                                <Mic className="w-3.5 h-3.5 text-hermes-gold" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5 text-hermes-teal" />
                              )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-[10px] font-medium text-muted-foreground">
                                  {entry.type === 'input' ? 'Speech Input' : 'TTS Output'}
                                </span>
                                {entry.voice && (
                                  <Badge variant="outline" className="text-[8px] h-4 border-hermes-teal/20 text-hermes-teal bg-hermes-teal/5">
                                    {entry.voice}
                                  </Badge>
                                )}
                                <span className="text-[9px] text-muted-foreground ml-auto">
                                  {formatTimestamp(entry.timestamp)}
                                </span>
                              </div>
                              <p className="text-xs text-hermes-cornsilk/80 truncate">
                                {entry.text}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[9px] text-muted-foreground">
                                  {entry.duration.toFixed(1)}s
                                </span>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => speakText(entry.text)}
                                className="h-6 w-6 p-0 text-muted-foreground hover:text-hermes-teal"
                              >
                                <Play className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteHistoryEntry(entry.id)}
                                className="h-6 w-6 p-0 text-muted-foreground hover:text-hermes-error"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

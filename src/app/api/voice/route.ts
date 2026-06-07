import { NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'
import { homedir } from 'os'

interface VoiceConfig {
  enabled: boolean
  inputDevice: string
  outputDevice: string
  voiceId: string
  voiceName: string
  language: string
  speed: number
  pitch: number
  volume: number
  noiseSuppression: boolean
  echoCancellation: boolean
}

interface VoiceStats {
  inputs: number
  outputs: number
  totalDuration: number
  lastUsed: string | null
}

interface VoiceResponse {
  voice: VoiceConfig
  stats: VoiceStats
}

function parseVoiceConfig(yamlContent: string): Partial<VoiceConfig> {
  const result: Partial<VoiceConfig> = {}

  // Find the voice: section (top-level, not indented under another key)
  // Match from "voice:" at start of line to next top-level key or end
  const voiceSectionMatch = yamlContent.match(
    /^voice:\n([\s\S]*?)(?=^[a-z_]|\z)/im
  )

  // Extract voice section fields
  const extractField = (section: string | undefined, field: string): string | undefined => {
    if (!section) return undefined
    const m = section.match(new RegExp(`^\\s+${field}:\\s*(.+)$`, 'im'))
    return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : undefined
  }

  // Try top-level voice: first, then agent.voice
  let voiceBlock: string | undefined
  let ttsBlock: string | undefined
  let sttBlock: string | undefined

  if (voiceSectionMatch) {
    voiceBlock = voiceSectionMatch[0]
  }

  // Extract tts section
  const ttsSectionMatch = yamlContent.match(
    /^tts:\n([\s\S]*?)(?=^[a-z_]|\z)/im
  )
  if (ttsSectionMatch) {
    ttsBlock = ttsSectionMatch[0]
  }

  // Extract stt section
  const sttSectionMatch = yamlContent.match(
    /^stt:\n([\s\S]*?)(?=^[a-z_]|\z)/im
  )
  if (sttSectionMatch) {
    sttBlock = sttSectionMatch[0]
  }

  // Parse voice.enabled from stt.enabled (STT enables voice input)
  const sttEnabled = extractField(sttBlock, 'enabled')
  const autoTts = extractField(voiceBlock, 'auto_tts')
  result.enabled = sttEnabled === 'true' || autoTts === 'true'

  // Parse voice settings from voice block - available for future use
  const ttsProvider = extractField(ttsBlock, 'provider')
  const edgeVoice = extractField(ttsBlock?.match(/^tts:\n[\s\S]*?^\s{2}edge:\n([\s\S]*?)(?=^\s{2}[a-z_]|\z)/im)?.[0] || '', 'voice')
  const elevenVoiceId = extractField(ttsBlock?.match(/^tts:\n[\s\S]*?^\s{2}elevenlabs:\n([\s\S]*?)(?=^\s{2}[a-z_]|\z)/im)?.[0] || '', 'voice_id')
  const openaiVoice = extractField(ttsBlock?.match(/^tts:\n[\s\S]*?^\s{2}openai:\n([\s\S]*?)(?=^\s{2}[a-z_]|\z)/im)?.[0] || '', 'voice')
  const piperVoice = extractField(ttsBlock?.match(/^tts:\n[\s\S]*?^\s{2}piper:\n([\s\S]*?)(?=^\s{2}[a-z_]|\z)/im)?.[0] || '', 'voice')

  // Determine voiceId and voiceName based on provider
  if (ttsProvider === 'edge' && edgeVoice) {
    result.voiceId = edgeVoice
    result.voiceName = edgeVoice
  } else if (ttsProvider === 'elevenlabs' && elevenVoiceId) {
    result.voiceId = elevenVoiceId
    result.voiceName = elevenVoiceId
  } else if (ttsProvider === 'openai' && openaiVoice) {
    result.voiceId = openaiVoice
    result.voiceName = openaiVoice
  } else if (ttsProvider === 'piper' && piperVoice) {
    result.voiceId = piperVoice
    result.voiceName = piperVoice
  }

  // Parse language from STT or TTS
  const sttLanguage = extractField(sttBlock, 'language')
  const ttsLanguage = extractField(ttsBlock, 'language')
  result.language = sttLanguage || ttsLanguage || undefined

  return result
}

export async function GET() {
  try {
    const configPath = join(homedir(), '.hermes', 'config.yaml')
    const yamlContent = readFileSync(configPath, 'utf-8')

    const parsed = parseVoiceConfig(yamlContent)

    const voice: VoiceConfig = {
      enabled: parsed.enabled ?? false,
      inputDevice: 'default',
      outputDevice: 'default',
      voiceId: parsed.voiceId || '',
      voiceName: parsed.voiceName || '',
      language: parsed.language || 'en-US',
      speed: 1.0,
      pitch: 1.0,
      volume: 1.0,
      noiseSuppression: true,
      echoCancellation: true,
    }

    const stats: VoiceStats = {
      inputs: 0,
      outputs: 0,
      totalDuration: 0,
      lastUsed: null,
    }

    const response: VoiceResponse = { voice, stats }
    return NextResponse.json(response)
  } catch (error) {
    console.error('Voice config read error:', error)

    // Return defaults on any error
    return NextResponse.json({
      voice: {
        enabled: false,
        inputDevice: 'default',
        outputDevice: 'default',
        voiceId: '',
        voiceName: '',
        language: 'en-US',
        speed: 1.0,
        pitch: 1.0,
        volume: 1.0,
        noiseSuppression: true,
        echoCancellation: true,
      },
      stats: {
        inputs: 0,
        outputs: 0,
        totalDuration: 0,
        lastUsed: null,
      },
    })
  }
}

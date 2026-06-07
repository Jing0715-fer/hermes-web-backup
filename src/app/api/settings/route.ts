import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

const CONFIG_PATH = join(process.env.HOME || '/Users/lijing', '.hermes', 'config.yaml')
const PROVIDER_CACHE_PATH = join(process.env.HOME || '/Users/lijing', '.hermes', 'provider_models_cache.json')

interface ProviderSetting {
  id: string
  name: string
  apiKey: string
  baseUrl?: string
  enabled: boolean
  models?: string[]
}

interface Settings {
  providers: ProviderSetting[]
  activeModel: string
  activeProvider: string
  theme: 'dark' | 'light'
  language: string
  voiceEnabled: boolean
}

function parseYaml(content: string): Record<string, any> {
  // Simple YAML parser for the config structure we need
  const result: Record<string, any> = {}
  let currentSection: string | null = null
  let currentSubSection: string | null = null

  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const indent = line.length - line.trimStart().length

    if (indent === 0) {
      // Top-level key
      const match = trimmed.match(/^(\w+):\s*(.*)/)
      if (match) {
        const [, key, value] = match
        currentSection = key
        currentSubSection = null
        if (value) {
          result[key] = parseYamlValue(value)
        } else {
          result[key] = {}
        }
      }
    } else if (indent === 2 && currentSection) {
      // Second-level key
      const match = trimmed.match(/^(\w+):\s*(.*)/)
      if (match) {
        const [, key, value] = match
        if (typeof result[currentSection] === 'object' && !Array.isArray(result[currentSection])) {
          if (value) {
            result[currentSection][key] = parseYamlValue(value)
          } else {
            result[currentSection][key] = {}
            currentSubSection = key
          }
        }
      }
    } else if (indent === 4 && currentSection && currentSubSection) {
      // Third-level key
      const match = trimmed.match(/^(\w+):\s*(.*)/)
      if (match) {
        const [, key, value] = match
        if (typeof result[currentSection]?.[currentSubSection] === 'object') {
          result[currentSection][currentSubSection][key] = parseYamlValue(value)
        }
      }
    }
  }

  return result
}

function parseYamlValue(value: string): any {
  if (value === 'true') return true
  if (value === 'false') return false
  if (value === 'null' || value === '') return null
  if (/^\d+$/.test(value)) return parseInt(value, 10)
  if (/^\d+\.\d+$/.test(value)) return parseFloat(value)
  // Remove quotes
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1)
  }
  return value
}

function loadProviderModels(): Record<string, string[]> {
  try {
    if (existsSync(PROVIDER_CACHE_PATH)) {
      const cache = JSON.parse(readFileSync(PROVIDER_CACHE_PATH, 'utf-8'))
      // Cache format: { "provider_id": { "at": ..., "fp": ..., "models": [...] }, ... }
      // Convert to: { "provider_id": ["model1", "model2", ...], ... }
      const result: Record<string, string[]> = {}
      for (const [id, value] of Object.entries(cache)) {
        if (value && typeof value === 'object' && Array.isArray((value as any).models)) {
          result[id] = (value as any).models
        } else if (Array.isArray(value)) {
          result[id] = value
        }
      }
      return result
    }
  } catch { /* ignore */ }
  return {}
}

function loadSettings(): Settings {
  const providers: ProviderSetting[] = []
  let activeModel = 'openrouter/owl-alpha'
  let activeProvider = 'openrouter'
  let theme: 'dark' | 'light' = 'dark'

  try {
    const configContent = readFileSync(CONFIG_PATH, 'utf-8')
    const config = parseYaml(configContent)

    // Parse model.default
    if (config.model?.default) {
      activeModel = config.model.default
      // Extract provider from model id (e.g., "openrouter/owl-alpha" -> "openrouter")
      const slashIndex = activeModel.indexOf('/')
      if (slashIndex > 0) {
        activeProvider = activeModel.slice(0, slashIndex)
      }
    }

    // Parse providers from config, or fall back to provider cache
    const providerModels = loadProviderModels()
    const providersConfig = config.providers || {}

    if (Object.keys(providersConfig).length > 0) {
      // Use providers from config
      for (const [id, providerConfig] of Object.entries(providersConfig)) {
        if (typeof providerConfig === 'object' && providerConfig !== null) {
          const pc = providerConfig as any
          const models = providerModels[id] || []
          providers.push({
            id,
            name: pc.name || id,
            apiKey: pc.api_key ? '***' : '',
            baseUrl: pc.base_url || undefined,
            enabled: true,
            models,
          })
        }
      }
    }

    // If no providers from config, use all providers from cache
    if (providers.length === 0 && Object.keys(providerModels).length > 0) {
      for (const [id, models] of Object.entries(providerModels)) {
        providers.push({
          id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
          apiKey: '***',
          enabled: id === activeProvider,  // Only enable the active provider by default
          models,
        })
      }
    }

    // Final fallback: add activeProvider if still empty
    if (providers.length === 0) {
      providers.push({
        id: activeProvider,
        name: activeProvider.charAt(0).toUpperCase() + activeProvider.slice(1),
        apiKey: '***',
        enabled: true,
        models: providerModels[activeProvider] || [],
      })
    }

    // Parse dashboard theme
    if (config.dashboard?.theme === 'light') {
      theme = 'light'
    }
  } catch (e) {
    console.error('[Settings API] Error reading config:', e)
    // Fallback defaults
    providers.push({
      id: 'openrouter',
      name: 'OpenRouter',
      apiKey: '***',
      baseUrl: 'https://openrouter.ai/api/v1',
      enabled: true,
    })
  }

  return {
    providers,
    activeModel,
    activeProvider,
    theme,
    language: 'en',
    voiceEnabled: false,
  }
}

export async function GET() {
  const settings = loadSettings()
  return NextResponse.json(settings)
}

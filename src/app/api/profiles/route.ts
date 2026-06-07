import { NextResponse } from 'next/server'
import { readFileSync, readdirSync, statSync, existsSync } from 'fs'
import { join } from 'path'

const HOME = process.env.HOME || '/Users/lijing'
const CONFIG_PATH = join(HOME, '.hermes', 'config.yaml')
const PROFILES_DIR = join(HOME, '.hermes', 'profiles')

interface ProfileResources {
  config: boolean
  skills: boolean
  sessions: boolean
}

interface Profile {
  id: string
  name: string
  description: string
  model: string
  temperature: number
  resources: ProfileResources
  lastActive: string | null
  isDefault: boolean
}

interface ProfilesResponse {
  profiles: Profile[]
  activeProfile: string
}

/**
 * Simple YAML parser — extracts top-level and second-level keys
 * sufficient for reading model.default and agent.temperature etc.
 */
function parseYaml(content: string): Record<string, any> {
  const result: Record<string, any> = {}
  let currentSection: string | null = null

  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const indent = line.length - line.trimStart().length

    if (indent === 0) {
      const match = trimmed.match(/^([\w_-]+):\s*(.*)/)
      if (match) {
        const [, key, value] = match
        currentSection = key
        if (value) {
          result[key] = parseYamlValue(value)
        } else {
          result[key] = {}
        }
      }
    } else if (indent === 2 && currentSection) {
      const match = trimmed.match(/^([\w_-]+):\s*(.*)/)
      if (match) {
        const [, key, value] = match
        if (typeof result[currentSection] === 'object' && !Array.isArray(result[currentSection])) {
          if (value) {
            result[currentSection][key] = parseYamlValue(value)
          } else {
            result[currentSection][key] = {}
          }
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
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1)
  }
  return value
}

/**
 * Read the main config.yaml and extract model + temperature defaults
 */
function readConfigDefaults(): { model: string; temperature: number } {
  let model = 'openrouter/owl-alpha'
  let temperature = 0.7

  try {
    const content = readFileSync(CONFIG_PATH, 'utf-8')
    const config = parseYaml(content)

    if (config.model?.default) {
      model = config.model.default
    }

    // Hermes doesn't have a top-level temperature in config,
    // but check agent section just in case
    if (typeof config.agent?.temperature === 'number') {
      temperature = config.agent.temperature
    }
  } catch {
    /* use defaults */
  }

  return { model, temperature }
}

/**
 * Scan ~/.hermes/profiles/ for profile subdirectories.
 * Each subdirectory may contain: config.yaml, skills/, sessions/
 */
function scanProfileDirectories(): Profile[] {
  const profiles: Profile[] = []

  if (!existsSync(PROFILES_DIR)) return profiles

  let entries: string[]
  try {
    entries = readdirSync(PROFILES_DIR)
  } catch {
    return profiles
  }

  for (const entry of entries) {
    const profileDir = join(PROFILES_DIR, entry)
    let stat: ReturnType<typeof statSync>
    try {
      stat = statSync(profileDir)
    } catch {
      continue
    }
    if (!stat.isDirectory()) continue

    const id = entry
    const name = entry.charAt(0).toUpperCase() + entry.slice(1)

    // Check for independent resources
    const hasConfig = existsSync(join(profileDir, 'config.yaml'))
    const hasSkills = existsSync(join(profileDir, 'skills'))
    const hasSessions = existsSync(join(profileDir, 'sessions'))

    // Try to read profile-specific config
    let model: string | undefined
    let temperature: number | undefined
    let description: string | undefined

    if (hasConfig) {
      try {
        const profileConfig = parseYaml(readFileSync(join(profileDir, 'config.yaml'), 'utf-8'))
        if (profileConfig.model?.default) {
          model = profileConfig.model.default
        }
        if (typeof profileConfig.agent?.temperature === 'number') {
          temperature = profileConfig.agent.temperature
        }
        if (profileConfig.description) {
          description = profileConfig.description
        }
      } catch {
        /* ignore parse errors */
      }
    }

    // Determine lastActive from directory mtime
    let lastActive: string | null = null
    try {
      const dirStat = statSync(profileDir)
      lastActive = dirStat.mtime.toISOString()
    } catch {
      /* ignore */
    }

    profiles.push({
      id,
      name,
      description: description || `${name} profile`,
      model: model || 'openrouter/owl-alpha',
      temperature: temperature ?? 0.7,
      resources: {
        config: hasConfig,
        skills: hasSkills,
        sessions: hasSessions,
      },
      lastActive,
      isDefault: id === 'default',
    })
  }

  return profiles
}

/**
 * Build the default profile when no profiles exist
 */
function buildDefaultProfile(): Profile {
  const { model, temperature } = readConfigDefaults()
  return {
    id: 'default',
    name: 'Default',
    description: 'Default profile',
    model,
    temperature,
    resources: {
      config: existsSync(CONFIG_PATH),
      skills: existsSync(join(HOME, '.hermes', 'skills')),
      sessions: existsSync(join(HOME, '.hermes', 'sessions')),
    },
    lastActive: null,
    isDefault: true,
  }
}

function buildProfilesResponse(): ProfilesResponse {
  const dirProfiles = scanProfileDirectories()

  let profiles: Profile[]
  let activeProfile: string

  if (dirProfiles.length > 0) {
    profiles = dirProfiles
    // Determine active profile: prefer 'default', otherwise first
    const defaultProfile = profiles.find(p => p.id === 'default')
    activeProfile = defaultProfile ? 'default' : profiles[0].id
  } else {
    // No profile directories — return default
    profiles = [buildDefaultProfile()]
    activeProfile = 'default'
  }

  return { profiles, activeProfile }
}

export async function GET() {
  try {
    const data = buildProfilesResponse()
    return NextResponse.json(data)
  } catch (error) {
    console.error('[Profiles API] Error:', error)
    // Always return at least the default profile on error
    return NextResponse.json({
      profiles: [buildDefaultProfile()],
      activeProfile: 'default',
    })
  }
}

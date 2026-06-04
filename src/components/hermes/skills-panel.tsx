'use client'

import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Search,
  Download,
  Check,
  Code,
  Palette,
  Cpu,
  BarChart3,
  MessageSquare,
  Shield,
  Globe,
  FileText,
  Image as ImageIcon,
  Database,
  Send,
  GitBranch,
  Container,
  Star,
  Loader2,
  X,
  ChevronRight,
  Clock,
  ArrowUpDown,
  StarHalf,
  Lock,
  Package,
  RefreshCw,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'

const SKILL_CATEGORIES = ['All', 'Creative', 'Automation', 'Management', 'Analysis', 'Communication', 'Security', 'DevOps']

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Creative: Palette,
  Automation: Cpu,
  Management: BarChart3,
  Analysis: Code,
  Communication: MessageSquare,
  Security: Shield,
  DevOps: Container,
}

interface SkillData {
  id: string
  name: string
  description: string
  category: string
  version: string
  author: string
  installed: boolean
  icon: string
  rating: number
  capabilities: string[]
  requirements: string[]
  recentUpdates: { version: string; date: string; note: string }[]
  longDescription: string
  permissions: string[]
  dependencies: string[]
  lastUpdated: string
  downloads: number
}

const MOCK_SKILLS: SkillData[] = [
  {
    id: '1', name: 'Code Generator', description: 'Generate production-ready code from natural language descriptions', category: 'Automation', version: '2.1.0', author: 'Nous Research', installed: true, icon: 'code', rating: 4.5,
    capabilities: ['Generate code in 20+ languages', 'Follow best practices and patterns', 'Create unit tests automatically', 'Refactor existing code', 'Explain generated code'],
    requirements: ['API Key required', 'Node.js 18+'],
    recentUpdates: [{ version: '2.1.0', date: '2024-12-15', note: 'Added TypeScript 5.4 support' }, { version: '2.0.0', date: '2024-11-20', note: 'Major rewrite with better context awareness' }, { version: '1.9.0', date: '2024-10-05', note: 'Added Rust support' }],
    longDescription: 'The Code Generator skill transforms natural language descriptions into production-ready code. It supports over 20 programming languages and follows industry best practices including SOLID principles, design patterns, and comprehensive error handling.',
    permissions: ['file:read', 'file:write', 'terminal:execute'],
    dependencies: ['node-runtime@18+', 'api-bridge@2.0'],
    lastUpdated: '2024-12-15',
    downloads: 24500,
  },
  {
    id: '2', name: 'Web Researcher', description: 'Deep web research with source verification and summarization', category: 'Analysis', version: '1.4.2', author: 'Hermes Community', installed: true, icon: 'globe', rating: 4.0,
    capabilities: ['Multi-source web search', 'Source credibility verification', 'Automatic summarization', 'Citation formatting', 'Real-time data lookup'],
    requirements: ['API Key required', 'Internet connection'],
    recentUpdates: [{ version: '1.4.2', date: '2024-12-10', note: 'Fixed citation formatting bug' }, { version: '1.4.0', date: '2024-11-15', note: 'Added real-time data support' }],
    longDescription: 'Web Researcher performs deep, multi-source web research with automatic credibility verification. It synthesizes information from multiple sources, verifies claims, and produces well-cited summaries suitable for reports and decision-making.',
    permissions: ['network:access', 'cache:read'],
    dependencies: ['web-kit@1.2', 'http-client@3.0'],
    lastUpdated: '2024-12-10',
    downloads: 18200,
  },
  {
    id: '3', name: 'Creative Writer', description: 'Generate creative content including stories, poems, and marketing copy', category: 'Creative', version: '3.0.1', author: 'Nous Research', installed: false, icon: 'palette', rating: 5.0,
    capabilities: ['Story and narrative generation', 'Poetry and verse writing', 'Marketing copy creation', 'Tone and style adaptation', 'SEO-optimized content'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '3.0.1', date: '2024-12-18', note: 'Improved story coherence over long texts' }, { version: '3.0.0', date: '2024-12-01', note: 'New creative engine with better style control' }],
    longDescription: 'Creative Writer is a versatile content generation skill that produces high-quality creative writing. From engaging stories and poems to compelling marketing copy, it adapts tone, style, and format to match your needs while maintaining originality and impact.',
    permissions: ['file:write'],
    dependencies: ['nlp-engine@2.1'],
    lastUpdated: '2024-12-18',
    downloads: 31000,
  },
  {
    id: '4', name: 'Data Analyst', description: 'Analyze datasets, create visualizations, and generate insights', category: 'Analysis', version: '1.8.0', author: 'DataOps Team', installed: true, icon: 'chart', rating: 3.5,
    capabilities: ['Statistical analysis', 'Data visualization creation', 'Trend identification', 'Anomaly detection', 'Report generation'],
    requirements: ['Python 3.10+', 'Pandas library'],
    recentUpdates: [{ version: '1.8.0', date: '2024-12-05', note: 'Added anomaly detection module' }, { version: '1.7.0', date: '2024-11-10', note: 'New chart types: radar, boxplot' }],
    longDescription: 'Data Analyst transforms raw datasets into actionable insights. It performs statistical analysis, creates beautiful visualizations, identifies trends and anomalies, and generates comprehensive reports that make complex data accessible and understandable.',
    permissions: ['file:read', 'file:write', 'python:execute'],
    dependencies: ['python-runtime@3.10+', 'pandas@2.0', 'matplotlib@3.7'],
    lastUpdated: '2024-12-05',
    downloads: 15600,
  },
  {
    id: '5', name: 'Task Manager', description: 'Break down complex tasks into manageable steps and track progress', category: 'Management', version: '2.3.0', author: 'Productivity Hub', installed: false, icon: 'list', rating: 3.0,
    capabilities: ['Task decomposition', 'Progress tracking', 'Priority assignment', 'Dependency mapping', 'Timeline estimation'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '2.3.0', date: '2024-12-12', note: 'Added Gantt chart view' }, { version: '2.2.0', date: '2024-11-08', note: 'Dependency mapping feature' }],
    longDescription: 'Task Manager helps break down complex projects into manageable steps with intelligent task decomposition, priority assignment, and dependency tracking. It provides timeline estimation and progress visualization to keep projects on track.',
    permissions: ['file:read', 'file:write'],
    dependencies: ['scheduler@1.0'],
    lastUpdated: '2024-12-12',
    downloads: 9800,
  },
  {
    id: '6', name: 'Email Composer', description: 'Draft professional emails with proper tone and formatting', category: 'Communication', version: '1.2.0', author: 'Hermes Community', installed: false, icon: 'mail', rating: 4.0,
    capabilities: ['Professional email drafting', 'Tone adjustment (formal/casual)', 'Template library', 'Subject line optimization', 'Response suggestion'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '1.2.0', date: '2024-11-28', note: 'Added response suggestion mode' }, { version: '1.1.0', date: '2024-10-15', note: 'New template library with 50+ templates' }],
    longDescription: 'Email Composer drafts professional emails with customizable tone and formatting. It includes a template library, subject line optimization, and intelligent response suggestions to streamline your email communication workflow.',
    permissions: ['network:access', 'file:read'],
    dependencies: ['smtp-bridge@1.1'],
    lastUpdated: '2024-11-28',
    downloads: 7400,
  },
  {
    id: '7', name: 'Security Scanner', description: 'Scan code and configs for security vulnerabilities', category: 'Security', version: '1.0.5', author: 'SecureLab', installed: false, icon: 'shield', rating: 4.5,
    capabilities: ['Vulnerability scanning', 'OWASP Top 10 detection', 'Dependency audit', 'Secret detection', 'Compliance checking'],
    requirements: ['API Key required', 'Node.js 18+'],
    recentUpdates: [{ version: '1.0.5', date: '2024-12-08', note: 'Added OWASP API Security checks' }, { version: '1.0.0', date: '2024-10-01', note: 'Initial release' }],
    longDescription: 'Security Scanner identifies vulnerabilities in your code and configurations. It checks against the OWASP Top 10, audits dependencies for known CVEs, detects accidentally committed secrets, and verifies compliance with security standards.',
    permissions: ['file:read', 'terminal:execute', 'network:access'],
    dependencies: ['node-runtime@18+', 'audit-db@latest'],
    lastUpdated: '2024-12-08',
    downloads: 12100,
  },
  {
    id: '8', name: 'Doc Generator', description: 'Generate documentation from code comments and structure', category: 'Automation', version: '2.0.0', author: 'DevTools Inc', installed: true, icon: 'file', rating: 3.5,
    capabilities: ['API documentation generation', 'README creation', 'Inline comment extraction', 'Changelog generation', 'Multi-format output (Markdown, HTML, PDF)'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '2.0.0', date: '2024-12-01', note: 'Complete rewrite with AI-powered summaries' }, { version: '1.5.0', date: '2024-09-20', note: 'Added PDF output support' }],
    longDescription: 'Doc Generator automatically creates comprehensive documentation from your codebase. It extracts inline comments, generates API references, creates READMEs, and produces changelogs in multiple output formats.',
    permissions: ['file:read', 'file:write'],
    dependencies: ['markdown-renderer@2.0', 'pdf-engine@1.3'],
    lastUpdated: '2024-12-01',
    downloads: 8900,
  },
  {
    id: '9', name: 'Translation Pro', description: 'Translate content between 50+ languages with context awareness', category: 'Communication', version: '1.5.3', author: 'LinguaAI', installed: false, icon: 'globe', rating: 4.5,
    capabilities: ['50+ language support', 'Context-aware translation', 'Technical term handling', 'Tone preservation', 'Batch translation'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '1.5.3', date: '2024-12-14', note: 'Added Korean and Vietnamese support' }, { version: '1.5.0', date: '2024-11-01', note: 'Batch translation feature' }],
    longDescription: 'Translation Pro delivers context-aware translations across 50+ languages. It preserves tone and nuance, handles technical terminology correctly, and supports batch processing for large-scale translation tasks.',
    permissions: ['network:access', 'cache:read', 'cache:write'],
    dependencies: ['nlp-engine@2.1', 'lang-models@latest'],
    lastUpdated: '2024-12-14',
    downloads: 19800,
  },
  {
    id: '10', name: 'Prompt Engineer', description: 'Craft and optimize prompts for better AI responses', category: 'Creative', version: '2.2.0', author: 'Nous Research', installed: false, icon: 'sparkle', rating: 4.0,
    capabilities: ['Prompt optimization', 'A/B testing prompts', 'Chain-of-thought structuring', 'Few-shot example generation', 'System prompt design'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '2.2.0', date: '2024-12-16', note: 'Added chain-of-thought optimizer' }, { version: '2.1.0', date: '2024-11-12', note: 'A/B testing dashboard' }],
    longDescription: 'Prompt Engineer helps you craft optimal prompts for any AI model. It includes prompt optimization algorithms, A/B testing capabilities, chain-of-thought structuring tools, and few-shot example generation to maximize AI response quality.',
    permissions: ['model:access', 'cache:write'],
    dependencies: ['api-bridge@2.0', 'analytics@1.1'],
    lastUpdated: '2024-12-16',
    downloads: 14200,
  },
  {
    id: '11', name: 'Image Generator', description: 'Create and edit images from text descriptions using AI models', category: 'Creative', version: '1.3.0', author: 'ArtForge Labs', installed: false, icon: 'image', rating: 4.5,
    capabilities: ['Text-to-image generation', 'Image editing and inpainting', 'Style transfer', 'Batch generation', 'Resolution upscaling'],
    requirements: ['API Key required', 'GPU recommended'],
    recentUpdates: [{ version: '1.3.0', date: '2024-12-17', note: 'Added SDXL Turbo support' }, { version: '1.2.0', date: '2024-11-25', note: 'Inpainting feature added' }],
    longDescription: 'Image Generator creates stunning visuals from text descriptions using state-of-the-art AI models. It supports style transfer, image editing, inpainting, batch generation, and resolution upscaling for professional-quality output.',
    permissions: ['network:access', 'file:write', 'gpu:access'],
    dependencies: ['image-processor@2.0', 'model-loader@1.5'],
    lastUpdated: '2024-12-17',
    downloads: 27300,
  },
  {
    id: '12', name: 'Database Manager', description: 'Manage databases with natural language queries and schema operations', category: 'Management', version: '1.1.2', author: 'DataForge', installed: false, icon: 'database', rating: 3.5,
    capabilities: ['Natural language to SQL', 'Schema visualization', 'Migration generation', 'Query optimization', 'Backup scheduling'],
    requirements: ['Database connection', 'Node.js 18+'],
    recentUpdates: [{ version: '1.1.2', date: '2024-12-13', note: 'Added PostgreSQL 16 support' }, { version: '1.1.0', date: '2024-11-18', note: 'Query optimization advisor' }],
    longDescription: 'Database Manager lets you interact with databases using natural language. It converts plain English to optimized SQL, visualizes schemas, generates migrations, and provides query optimization recommendations.',
    permissions: ['database:read', 'database:write', 'terminal:execute'],
    dependencies: ['sql-parser@3.0', 'schema-kit@1.2', 'node-runtime@18+'],
    lastUpdated: '2024-12-13',
    downloads: 6500,
  },
  {
    id: '13', name: 'API Tester', description: 'Test and validate REST/GraphQL APIs with automated test generation', category: 'DevOps', version: '2.0.1', author: 'QA Tools Co', installed: false, icon: 'send', rating: 4.0,
    capabilities: ['Automated test generation', 'REST and GraphQL support', 'Load testing', 'Response validation', 'Environment management'],
    requirements: ['API Key required', 'Node.js 18+'],
    recentUpdates: [{ version: '2.0.1', date: '2024-12-11', note: 'GraphQL mutation testing' }, { version: '2.0.0', date: '2024-11-30', note: 'Load testing feature added' }],
    longDescription: 'API Tester automates API testing for both REST and GraphQL endpoints. It generates test cases from OpenAPI specs, validates responses, performs load testing, and manages test environments for comprehensive API quality assurance.',
    permissions: ['network:access', 'file:read', 'file:write', 'terminal:execute'],
    dependencies: ['http-client@3.0', 'node-runtime@18+'],
    lastUpdated: '2024-12-11',
    downloads: 11700,
  },
  {
    id: '14', name: 'Git Assistant', description: 'Smart Git operations with conflict resolution and branch management', category: 'DevOps', version: '1.6.0', author: 'DevFlow', installed: false, icon: 'git', rating: 4.0,
    capabilities: ['Smart commit messages', 'Conflict resolution assistance', 'Branch management', 'PR description generation', 'Changelog from commits'],
    requirements: ['Git CLI', 'Node.js 18+'],
    recentUpdates: [{ version: '1.6.0', date: '2024-12-09', note: 'Auto-resolve simple merge conflicts' }, { version: '1.5.0', date: '2024-11-05', note: 'PR description generator' }],
    longDescription: 'Git Assistant streamlines your Git workflow with intelligent commit messages, merge conflict resolution, branch management, and automated PR descriptions. It helps maintain clean repository history and efficient collaboration.',
    permissions: ['terminal:execute', 'file:read', 'file:write'],
    dependencies: ['git-bridge@1.3', 'node-runtime@18+'],
    lastUpdated: '2024-12-09',
    downloads: 10300,
  },
  {
    id: '15', name: 'Docker Manager', description: 'Manage Docker containers, images, and compose stacks effortlessly', category: 'DevOps', version: '1.2.4', author: 'ContainerOps', installed: false, icon: 'container', rating: 3.0,
    capabilities: ['Container lifecycle management', 'Compose stack deployment', 'Image optimization', 'Resource monitoring', 'Log aggregation'],
    requirements: ['Docker Engine', 'Docker Compose v2'],
    recentUpdates: [{ version: '1.2.4', date: '2024-12-06', note: 'Added Docker Compose watch support' }, { version: '1.2.0', date: '2024-11-14', note: 'Image size optimization tool' }],
    longDescription: 'Docker Manager simplifies container orchestration with intuitive management of containers, images, and compose stacks. It includes resource monitoring, image optimization, and log aggregation for efficient container operations.',
    permissions: ['terminal:execute', 'docker:access', 'network:access'],
    dependencies: ['docker-bridge@2.0', 'compose-kit@1.1'],
    lastUpdated: '2024-12-06',
    downloads: 5800,
  },
]

function getSkillIcon(icon: string, className = 'w-5 h-5') {
  switch (icon) {
    case 'code': return <Code className={className} />
    case 'globe': return <Globe className={className} />
    case 'palette': return <Palette className={className} />
    case 'chart': return <BarChart3 className={className} />
    case 'list': return <BarChart3 className={className} />
    case 'mail': return <MessageSquare className={className} />
    case 'shield': return <Shield className={className} />
    case 'file': return <FileText className={className} />
    case 'sparkle': return <Sparkles className={className} />
    case 'image': return <ImageIcon className={className} />
    case 'database': return <Database className={className} />
    case 'send': return <Send className={className} />
    case 'git': return <GitBranch className={className} />
    case 'container': return <Container className={className} />
    default: return <Sparkles className={className} />
  }
}

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4.5 h-4.5',
    lg: 'w-5 h-5',
  }
  const iconSize = sizeClasses[size]

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const diff = rating - star
        if (diff >= 0) {
          // Full star
          return (
            <Star key={star} className={`${iconSize} text-hermes-gold fill-hermes-gold drop-shadow-[0_0_3px_rgba(255,215,0,0.4)]`} />
          )
        } else if (diff >= -0.5) {
          // Half star
          return (
            <span key={star} className="relative inline-flex">
              <Star className={`${iconSize} text-hermes-border`} />
              <span className="absolute inset-0 overflow-hidden w-1/2">
                <Star className={`${iconSize} text-hermes-gold fill-hermes-gold drop-shadow-[0_0_3px_rgba(255,215,0,0.4)]`} />
              </span>
            </span>
          )
        } else {
          // Empty star
          return (
            <Star key={star} className={`${iconSize} text-hermes-border`} />
          )
        }
      })}
      <span className={`text-muted-foreground ml-1 ${size === 'lg' ? 'text-sm' : 'text-[10px]'}`}>
        {rating.toFixed(1)}
      </span>
    </div>
  )
}

type InstallState = 'idle' | 'installing' | 'installed'
type SortOption = 'name' | 'rating' | 'installed' | 'category'

function formatDownloads(num: number): string {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`
  return num.toString()
}

export function SkillsPanel() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [skills, setSkills] = useState(MOCK_SKILLS)
  const [selectedSkill, setSelectedSkill] = useState<SkillData | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [installStates, setInstallStates] = useState<Record<string, InstallState>>({})
  const [installProgress, setInstallProgress] = useState<Record<string, number>>({})
  const [sortBy, setSortBy] = useState<SortOption>('name')
  const [detailTab, setDetailTab] = useState('overview')

  // Compute category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: skills.length }
    skills.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1
    })
    return counts
  }, [skills])

  // Get recently updated skills (sorted by lastUpdated desc, top 4)
  const recentlyUpdated = useMemo(() => {
    return [...skills]
      .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime())
      .slice(0, 4)
  }, [skills])

  // Filtered and sorted skills
  const filtered = useMemo(() => {
    const result = skills.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()) ||
        s.category.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = category === 'All' || s.category === category
      return matchesSearch && matchesCategory
    })

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'rating':
          return b.rating - a.rating
        case 'installed':
          if (a.installed === b.installed) return a.name.localeCompare(b.name)
          return a.installed ? -1 : 1
        case 'category':
          if (a.category === b.category) return a.name.localeCompare(b.name)
          return a.category.localeCompare(b.category)
        default:
          return 0
      }
    })

    return result
  }, [skills, search, category, sortBy])

  const toggleInstall = useCallback((id: string) => {
    const skill = skills.find((s) => s.id === id)
    if (!skill) return

    if (skill.installed) {
      // Uninstall with animation
      setInstallStates((prev) => ({ ...prev, [id]: 'installing' }))
      setInstallProgress((prev) => ({ ...prev, [id]: 100 }))

      // Quick uninstall animation
      const steps = 10
      const interval = setInterval(() => {
        setInstallProgress((prev) => {
          const current = prev[id] || 100
          const next = Math.max(current - (100 / steps), 0)
          if (next <= 0) {
            clearInterval(interval)
            setSkills((prev3) =>
              prev3.map((s) => s.id === id ? { ...s, installed: false } : s)
            )
            setInstallStates((prev2) => ({ ...prev2, [id]: 'installed' }))
            setTimeout(() => {
              setInstallStates((prev2) => ({ ...prev2, [id]: 'idle' }))
              setInstallProgress((prev2) => {
                const copy = { ...prev2 }
                delete copy[id]
                return copy
              })
            }, 800)
          }
          return { ...prev, [id]: next }
        })
      }, 60)
    } else {
      // Start install animation
      setInstallStates((prev) => ({ ...prev, [id]: 'installing' }))
      setInstallProgress((prev) => ({ ...prev, [id]: 0 }))

      // Animate progress over 2 seconds
      const steps = 20
      const interval = setInterval(() => {
        setInstallProgress((prev) => {
          const current = prev[id] || 0
          const next = Math.min(current + (100 / steps), 100)
          if (next >= 100) {
            clearInterval(interval)
            setInstallStates((prev2) => ({ ...prev2, [id]: 'installed' }))
            setSkills((prev3) =>
              prev3.map((s) => s.id === id ? { ...s, installed: true } : s)
            )
            // Reset to idle after showing "Installed" for a moment
            setTimeout(() => {
              setInstallStates((prev2) => ({ ...prev2, [id]: 'idle' }))
              setInstallProgress((prev2) => {
                const copy = { ...prev2 }
                delete copy[id]
                return copy
              })
            }, 1500)
          }
          return { ...prev, [id]: next }
        })
      }, 100)
    }
  }, [skills])

  const openDetail = (skill: SkillData) => {
    setSelectedSkill(skill)
    setDetailTab('overview')
    setDetailOpen(true)
  }

  const getInstallButton = (skill: SkillData, fullWidth = false) => {
    const state = installStates[skill.id] || 'idle'
    const isInstalled = skill.installed || state === 'installed'

    if (state === 'installing') {
      const isUninstalling = !skill.installed && (installProgress[skill.id] || 0) > 0
      return (
        <div className={fullWidth ? 'w-full' : ''}>
          <div className="flex items-center gap-2 mb-1.5">
            <Loader2 className="w-3 h-3 animate-spin text-hermes-gold" />
            <span className="text-xs text-hermes-gold">
              {skill.installed ? 'Uninstalling...' : 'Installing...'}
            </span>
            <span className="text-xs text-muted-foreground">{Math.round(installProgress[skill.id] || 0)}%</span>
          </div>
          <motion.div
            className="h-1.5 rounded-full bg-hermes-bg overflow-hidden"
          >
            <motion.div
              className={`h-full rounded-full ${skill.installed ? 'bg-hermes-error' : 'bg-hermes-gold'}`}
              initial={{ width: '0%' }}
              animate={{ width: `${installProgress[skill.id] || 0}%` }}
              transition={{ duration: 0.1 }}
            />
          </motion.div>
        </div>
      )
    }

    if (state === 'installed') {
      return (
        <Button
          size="sm"
          variant="outline"
          className={`h-7 text-xs border-hermes-success/40 text-hermes-success ${fullWidth ? 'w-full' : ''}`}
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <Check className="w-3 h-3 mr-1 inline" />
          </motion.div>
          Installed
        </Button>
      )
    }

    if (isInstalled) {
      return (
        <Button
          onClick={(e) => { e.stopPropagation(); toggleInstall(skill.id) }}
          size="sm"
          variant="outline"
          className={`h-7 text-xs border-hermes-border text-hermes-success hover:text-hermes-error hover:border-hermes-error transition-colors group ${fullWidth ? 'w-full' : ''}`}
        >
          <Check className="w-3 h-3 mr-1 group-hover:hidden" />
          <X className="w-3 h-3 mr-1 hidden group-hover:block" />
          <span className="group-hover:hidden">Installed</span>
          <span className="hidden group-hover:inline">Uninstall</span>
        </Button>
      )
    }

    return (
      <Button
        onClick={(e) => { e.stopPropagation(); toggleInstall(skill.id) }}
        size="sm"
        className={`h-7 text-xs bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold transition-colors ${fullWidth ? 'w-full' : ''}`}
      >
        <Download className="w-3 h-3 mr-1" /> Install
      </Button>
    )
  }

  const getPermissionIcon = (perm: string) => {
    if (perm.includes('file')) return <FileText className="w-3 h-3" />
    if (perm.includes('network')) return <Globe className="w-3 h-3" />
    if (perm.includes('terminal')) return <Code className="w-3 h-3" />
    if (perm.includes('database')) return <Database className="w-3 h-3" />
    if (perm.includes('docker')) return <Container className="w-3 h-3" />
    if (perm.includes('cache')) return <Cpu className="w-3 h-3" />
    if (perm.includes('gpu')) return <Cpu className="w-3 h-3" />
    if (perm.includes('model')) return <Sparkles className="w-3 h-3" />
    if (perm.includes('python')) return <Code className="w-3 h-3" />
    return <Lock className="w-3 h-3" />
  }

  const installedCount = skills.filter((s) => s.installed).length

  return (
    <div className="h-full flex flex-col p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-hermes-gold">Skills</h2>
          <Badge variant="outline" className="border-hermes-gold/30 text-hermes-gold bg-hermes-gold/5">
            {installedCount}/{skills.length} installed
          </Badge>
          <Badge variant="outline" className="border-hermes-teal/30 text-hermes-teal bg-hermes-teal/5 ml-1">
            {formatDownloads(skills.reduce((a, s) => a + s.downloads, 0))} total downloads
          </Badge>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, category, or description..."
            className="pl-9 bg-hermes-bg border-hermes-border focus:border-hermes-bronze text-hermes-cornsilk placeholder:text-muted-foreground"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-cornsilk"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger className="w-[170px] bg-hermes-bg border-hermes-border text-hermes-cornsilk text-xs h-9">
            <ArrowUpDown className="w-3.5 h-3.5 mr-1" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-hermes-surface border-hermes-border">
            <SelectItem value="name" className="text-hermes-cornsilk text-xs focus:bg-hermes-bg focus:text-hermes-gold">Name</SelectItem>
            <SelectItem value="rating" className="text-hermes-cornsilk text-xs focus:bg-hermes-bg focus:text-hermes-gold">Rating</SelectItem>
            <SelectItem value="installed" className="text-hermes-cornsilk text-xs focus:bg-hermes-bg focus:text-hermes-gold">Installed</SelectItem>
            <SelectItem value="category" className="text-hermes-cornsilk text-xs focus:bg-hermes-bg focus:text-hermes-gold">Category</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto custom-scrollbar pb-1">
        {SKILL_CATEGORIES.map((cat) => {
          const CatIcon = CATEGORY_ICONS[cat]
          const count = categoryCounts[cat] || 0
          const isActive = category === cat
          return (
            <motion.button
              key={cat}
              onClick={() => setCategory(cat)}
              whileTap={{ scale: 0.95 }}
              className={`relative px-3 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 min-h-[32px] ${
                isActive
                  ? 'bg-hermes-gold text-hermes-bg shadow-md shadow-hermes-gold/20'
                  : 'bg-hermes-surface text-muted-foreground hover:text-hermes-cornsilk border border-hermes-border hover:border-hermes-bronze/40'
              }`}
            >
              {CatIcon && <CatIcon className="w-3 h-3" />}
              <span>{cat}</span>
              <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[9px] font-bold px-1 ${
                isActive
                  ? 'bg-hermes-bg/20 text-hermes-bg'
                  : 'bg-hermes-border/50 text-muted-foreground'
              }`}>
                {count}
              </span>
            </motion.button>
          )
        })}
      </div>

      {/* Recently Updated Section */}
      {!search && category === 'All' && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <RefreshCw className="w-3.5 h-3.5 text-hermes-teal" />
            <h3 className="text-xs font-semibold text-hermes-teal uppercase tracking-wider">Recently Updated</h3>
          </div>
          <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2 max-w-full">
            {recentlyUpdated.map((skill) => (
              <motion.div
                key={`recent-${skill.id}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => openDetail(skill)}
                className="flex-shrink-0 w-48 cursor-pointer"
              >
                <Card className="bg-hermes-bg border-hermes-border hover:border-hermes-teal/40 transition-all duration-200 hover-lift hover-glow">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-7 h-7 rounded-md bg-hermes-surface border border-hermes-border flex items-center justify-center text-hermes-teal">
                        {getSkillIcon(skill.icon, 'w-3.5 h-3.5')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-hermes-cornsilk truncate">{skill.name}</p>
                        <p className="text-[9px] text-muted-foreground">v{skill.version}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-2.5 h-2.5 text-hermes-teal/60" />
                      <span className="text-[9px] text-hermes-teal/80">{skill.lastUpdated}</span>
                      {skill.installed && (
                        <Badge className="ml-auto text-[8px] h-4 bg-hermes-success/20 text-hermes-success border border-hermes-success/30 px-1">
                          <Check className="w-2 h-2 mr-0.5" />ON
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Skills Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 auto-rows-min">
          {filtered.map((skill, index) => {
            const CategoryIcon = CATEGORY_ICONS[skill.category] || Sparkles
            return (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
              >
                <Card
                  className="bg-hermes-surface border-hermes-border hover:border-hermes-bronze/30 transition-all duration-200 cursor-pointer hover-lift hover-glow press-effect"
                  onClick={() => openDetail(skill)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg bg-hermes-bg border border-hermes-border flex items-center justify-center text-hermes-teal relative overflow-hidden">
                          {getSkillIcon(skill.icon)}
                          {skill.installed && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-hermes-success flex items-center justify-center"
                            >
                              <Check className="w-2 h-2 text-white" />
                            </motion.div>
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-sm text-hermes-gold leading-tight">{skill.name}</CardTitle>
                          <CardDescription className="text-[10px] mt-0.5">v{skill.version} · {skill.author}</CardDescription>
                          {skill.rating >= 4.5 && (
                            <Badge className="mt-1 text-[8px] h-4 bg-hermes-gold/20 text-hermes-gold border border-hermes-gold/30 px-1">
                              <Sparkles className="w-2 h-2 mr-0.5" /> Featured
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <StarRating rating={skill.rating} />
                        <span className="text-[9px] text-muted-foreground">{formatDownloads(skill.downloads)} downloads</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{skill.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                        <CategoryIcon className="w-3 h-3 mr-1" />
                        {skill.category}
                      </Badge>
                      {getInstallButton(skill)}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Search className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-sm">No skills found</p>
            <p className="text-xs mt-1">Try adjusting your search or filter</p>
          </div>
        )}
      </div>

      {/* Skill Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg max-h-[85vh] overflow-y-auto custom-scrollbar">
          <AnimatePresence>
            {selectedSkill && (
              <motion.div
                key={selectedSkill.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <DialogHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-hermes-bg border border-hermes-gold/30 flex items-center justify-center text-hermes-teal relative">
                        {getSkillIcon(selectedSkill.icon, 'w-7 h-7')}
                        {selectedSkill.installed && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-hermes-success flex items-center justify-center border-2 border-hermes-surface"
                          >
                            <Check className="w-3 h-3 text-white" />
                          </motion.div>
                        )}
                      </div>
                      <div>
                        <DialogTitle className="text-lg text-hermes-gold">{selectedSkill.name}</DialogTitle>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">v{selectedSkill.version}</Badge>
                          <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">{selectedSkill.author}</Badge>
                          <Badge variant="outline" className="text-[10px] border-hermes-gold/30 text-hermes-gold">{selectedSkill.category}</Badge>
                          <span className="text-[10px] text-muted-foreground">{formatDownloads(selectedSkill.downloads)} downloads</span>
                        </div>
                      </div>
                    </div>
                    <StarRating rating={selectedSkill.rating} size="md" />
                  </div>
                </DialogHeader>

                {/* Tabs for detail sections */}
                <div className="mt-4">
                  <Tabs value={detailTab} onValueChange={setDetailTab}>
                    <TabsList className="bg-hermes-bg w-full">
                      <TabsTrigger value="overview" className="text-xs flex-1 data-[state=active]:text-hermes-gold data-[state=active]:bg-hermes-surface">
                        Overview
                      </TabsTrigger>
                      <TabsTrigger value="changelog" className="text-xs flex-1 data-[state=active]:text-hermes-gold data-[state=active]:bg-hermes-surface">
                        Changelog
                      </TabsTrigger>
                      <TabsTrigger value="permissions" className="text-xs flex-1 data-[state=active]:text-hermes-gold data-[state=active]:bg-hermes-surface">
                        Permissions
                      </TabsTrigger>
                      <TabsTrigger value="dependencies" className="text-xs flex-1 data-[state=active]:text-hermes-gold data-[state=active]:bg-hermes-surface">
                        Deps
                      </TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="mt-4">
                      <div className="space-y-5">
                        {/* Description */}
                        <div>
                          <p className="text-sm text-hermes-cornsilk leading-relaxed">{selectedSkill.longDescription}</p>
                        </div>

                        {/* Capabilities */}
                        <div>
                          <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">Capabilities</h4>
                          <ul className="space-y-1.5">
                            {selectedSkill.capabilities.map((cap, i) => (
                              <li key={i} className="flex items-center gap-2 text-xs text-hermes-cornsilk">
                                <ChevronRight className="w-3 h-3 text-hermes-teal flex-shrink-0" />
                                {cap}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Requirements */}
                        <div>
                          <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">Requirements</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedSkill.requirements.map((req, i) => (
                              <Badge key={i} variant="outline" className="text-[10px] border-hermes-warning/30 text-hermes-warning">
                                {req}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Changelog Tab */}
                    <TabsContent value="changelog" className="mt-4">
                      <div className="space-y-3">
                        {selectedSkill.recentUpdates.map((update, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="relative pl-6"
                          >
                            {/* Timeline line */}
                            {i < selectedSkill.recentUpdates.length - 1 && (
                              <div className="absolute left-[7px] top-5 bottom-0 w-px bg-hermes-border" />
                            )}
                            {/* Timeline dot */}
                            <div className={`absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 ${
                              i === 0
                                ? 'border-hermes-teal bg-hermes-teal/20'
                                : 'border-hermes-border bg-hermes-surface'
                            }`} />
                            <div>
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-mono text-hermes-teal font-semibold">v{update.version}</span>
                                <span className="text-[10px] text-muted-foreground">{update.date}</span>
                                {i === 0 && (
                                  <Badge className="text-[8px] h-4 bg-hermes-teal/15 text-hermes-teal border-0 px-1.5">Latest</Badge>
                                )}
                              </div>
                              <p className="text-xs text-hermes-cornsilk">{update.note}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </TabsContent>

                    {/* Permissions Tab */}
                    <TabsContent value="permissions" className="mt-4">
                      <div className="space-y-2.5">
                        <p className="text-xs text-muted-foreground mb-3">
                          This skill requires the following permissions to function properly:
                        </p>
                        {selectedSkill.permissions.map((perm, i) => {
                          const [scope, action] = perm.split(':')
                          return (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04 }}
                              className="flex items-center gap-3 p-2.5 rounded-lg bg-hermes-bg border border-hermes-border"
                            >
                              <div className="w-7 h-7 rounded-md bg-hermes-surface border border-hermes-border flex items-center justify-center text-hermes-warning">
                                {getPermissionIcon(perm)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-hermes-cornsilk">{scope}</p>
                                <p className="text-[10px] text-muted-foreground">{action} access</p>
                              </div>
                              <Lock className="w-3 h-3 text-hermes-warning/50" />
                            </motion.div>
                          )
                        })}
                      </div>
                    </TabsContent>

                    {/* Dependencies Tab */}
                    <TabsContent value="dependencies" className="mt-4">
                      <div className="space-y-2.5">
                        <p className="text-xs text-muted-foreground mb-3">
                          This skill depends on the following packages:
                        </p>
                        {selectedSkill.dependencies.map((dep, i) => {
                          const [name, version] = dep.split('@')
                          return (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04 }}
                              className="flex items-center gap-3 p-2.5 rounded-lg bg-hermes-bg border border-hermes-border"
                            >
                              <div className="w-7 h-7 rounded-md bg-hermes-surface border border-hermes-border flex items-center justify-center text-hermes-teal">
                                <Package className="w-3.5 h-3.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-hermes-cornsilk font-mono">{name}</p>
                                <p className="text-[10px] text-muted-foreground">v{version || 'latest'}</p>
                              </div>
                              <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground h-5">
                                required
                              </Badge>
                            </motion.div>
                          )
                        })}
                      </div>

                      <Separator className="my-4 bg-hermes-border" />

                      <div>
                        <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">System Requirements</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedSkill.requirements.map((req, i) => (
                            <Badge key={i} variant="outline" className="text-[10px] border-hermes-warning/30 text-hermes-warning">
                              {req}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                {/* Install/Uninstall Button */}
                <div className="pt-4 mt-4 border-t border-hermes-border">
                  {getInstallButton(selectedSkill, true)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  )
}

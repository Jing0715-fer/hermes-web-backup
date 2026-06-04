'use client'

import { useState, useCallback } from 'react'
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
}

const MOCK_SKILLS: SkillData[] = [
  {
    id: '1', name: 'Code Generator', description: 'Generate production-ready code from natural language descriptions', category: 'Automation', version: '2.1.0', author: 'Nous Research', installed: true, icon: 'code', rating: 5,
    capabilities: ['Generate code in 20+ languages', 'Follow best practices and patterns', 'Create unit tests automatically', 'Refactor existing code', 'Explain generated code'],
    requirements: ['API Key required', 'Node.js 18+'],
    recentUpdates: [{ version: '2.1.0', date: '2024-12-15', note: 'Added TypeScript 5.4 support' }, { version: '2.0.0', date: '2024-11-20', note: 'Major rewrite with better context awareness' }],
    longDescription: 'The Code Generator skill transforms natural language descriptions into production-ready code. It supports over 20 programming languages and follows industry best practices including SOLID principles, design patterns, and comprehensive error handling.',
  },
  {
    id: '2', name: 'Web Researcher', description: 'Deep web research with source verification and summarization', category: 'Analysis', version: '1.4.2', author: 'Hermes Community', installed: true, icon: 'globe', rating: 4,
    capabilities: ['Multi-source web search', 'Source credibility verification', 'Automatic summarization', 'Citation formatting', 'Real-time data lookup'],
    requirements: ['API Key required', 'Internet connection'],
    recentUpdates: [{ version: '1.4.2', date: '2024-12-10', note: 'Fixed citation formatting bug' }, { version: '1.4.0', date: '2024-11-15', note: 'Added real-time data support' }],
    longDescription: 'Web Researcher performs deep, multi-source web research with automatic credibility verification. It synthesizes information from multiple sources, verifies claims, and produces well-cited summaries suitable for reports and decision-making.',
  },
  {
    id: '3', name: 'Creative Writer', description: 'Generate creative content including stories, poems, and marketing copy', category: 'Creative', version: '3.0.1', author: 'Nous Research', installed: false, icon: 'palette', rating: 5,
    capabilities: ['Story and narrative generation', 'Poetry and verse writing', 'Marketing copy creation', 'Tone and style adaptation', 'SEO-optimized content'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '3.0.1', date: '2024-12-18', note: 'Improved story coherence over long texts' }, { version: '3.0.0', date: '2024-12-01', note: 'New creative engine with better style control' }],
    longDescription: 'Creative Writer is a versatile content generation skill that produces high-quality creative writing. From engaging stories and poems to compelling marketing copy, it adapts tone, style, and format to match your needs while maintaining originality and impact.',
  },
  {
    id: '4', name: 'Data Analyst', description: 'Analyze datasets, create visualizations, and generate insights', category: 'Analysis', version: '1.8.0', author: 'DataOps Team', installed: true, icon: 'chart', rating: 4,
    capabilities: ['Statistical analysis', 'Data visualization creation', 'Trend identification', 'Anomaly detection', 'Report generation'],
    requirements: ['Python 3.10+', 'Pandas library'],
    recentUpdates: [{ version: '1.8.0', date: '2024-12-05', note: 'Added anomaly detection module' }, { version: '1.7.0', date: '2024-11-10', note: 'New chart types: radar, boxplot' }],
    longDescription: 'Data Analyst transforms raw datasets into actionable insights. It performs statistical analysis, creates beautiful visualizations, identifies trends and anomalies, and generates comprehensive reports that make complex data accessible and understandable.',
  },
  {
    id: '5', name: 'Task Manager', description: 'Break down complex tasks into manageable steps and track progress', category: 'Management', version: '2.3.0', author: 'Productivity Hub', installed: false, icon: 'list', rating: 3,
    capabilities: ['Task decomposition', 'Progress tracking', 'Priority assignment', 'Dependency mapping', 'Timeline estimation'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '2.3.0', date: '2024-12-12', note: 'Added Gantt chart view' }, { version: '2.2.0', date: '2024-11-08', note: 'Dependency mapping feature' }],
    longDescription: 'Task Manager helps break down complex projects into manageable steps with intelligent task decomposition, priority assignment, and dependency tracking. It provides timeline estimation and progress visualization to keep projects on track.',
  },
  {
    id: '6', name: 'Email Composer', description: 'Draft professional emails with proper tone and formatting', category: 'Communication', version: '1.2.0', author: 'Hermes Community', installed: false, icon: 'mail', rating: 4,
    capabilities: ['Professional email drafting', 'Tone adjustment (formal/casual)', 'Template library', 'Subject line optimization', 'Response suggestion'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '1.2.0', date: '2024-11-28', note: 'Added response suggestion mode' }, { version: '1.1.0', date: '2024-10-15', note: 'New template library with 50+ templates' }],
    longDescription: 'Email Composer drafts professional emails with customizable tone and formatting. It includes a template library, subject line optimization, and intelligent response suggestions to streamline your email communication workflow.',
  },
  {
    id: '7', name: 'Security Scanner', description: 'Scan code and configs for security vulnerabilities', category: 'Security', version: '1.0.5', author: 'SecureLab', installed: false, icon: 'shield', rating: 4,
    capabilities: ['Vulnerability scanning', 'OWASP Top 10 detection', 'Dependency audit', 'Secret detection', 'Compliance checking'],
    requirements: ['API Key required', 'Node.js 18+'],
    recentUpdates: [{ version: '1.0.5', date: '2024-12-08', note: 'Added OWASP API Security checks' }, { version: '1.0.0', date: '2024-10-01', note: 'Initial release' }],
    longDescription: 'Security Scanner identifies vulnerabilities in your code and configurations. It checks against the OWASP Top 10, audits dependencies for known CVEs, detects accidentally committed secrets, and verifies compliance with security standards.',
  },
  {
    id: '8', name: 'Doc Generator', description: 'Generate documentation from code comments and structure', category: 'Automation', version: '2.0.0', author: 'DevTools Inc', installed: true, icon: 'file', rating: 3,
    capabilities: ['API documentation generation', 'README creation', 'Inline comment extraction', 'Changelog generation', 'Multi-format output (Markdown, HTML, PDF)'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '2.0.0', date: '2024-12-01', note: 'Complete rewrite with AI-powered summaries' }, { version: '1.5.0', date: '2024-09-20', note: 'Added PDF output support' }],
    longDescription: 'Doc Generator automatically creates comprehensive documentation from your codebase. It extracts inline comments, generates API references, creates READMEs, and produces changelogs in multiple output formats.',
  },
  {
    id: '9', name: 'Translation Pro', description: 'Translate content between 50+ languages with context awareness', category: 'Communication', version: '1.5.3', author: 'LinguaAI', installed: false, icon: 'globe', rating: 5,
    capabilities: ['50+ language support', 'Context-aware translation', 'Technical term handling', 'Tone preservation', 'Batch translation'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '1.5.3', date: '2024-12-14', note: 'Added Korean and Vietnamese support' }, { version: '1.5.0', date: '2024-11-01', note: 'Batch translation feature' }],
    longDescription: 'Translation Pro delivers context-aware translations across 50+ languages. It preserves tone and nuance, handles technical terminology correctly, and supports batch processing for large-scale translation tasks.',
  },
  {
    id: '10', name: 'Prompt Engineer', description: 'Craft and optimize prompts for better AI responses', category: 'Creative', version: '2.2.0', author: 'Nous Research', installed: false, icon: 'sparkle', rating: 4,
    capabilities: ['Prompt optimization', 'A/B testing prompts', 'Chain-of-thought structuring', 'Few-shot example generation', 'System prompt design'],
    requirements: ['API Key required'],
    recentUpdates: [{ version: '2.2.0', date: '2024-12-16', note: 'Added chain-of-thought optimizer' }, { version: '2.1.0', date: '2024-11-12', note: 'A/B testing dashboard' }],
    longDescription: 'Prompt Engineer helps you craft optimal prompts for any AI model. It includes prompt optimization algorithms, A/B testing capabilities, chain-of-thought structuring tools, and few-shot example generation to maximize AI response quality.',
  },
  {
    id: '11', name: 'Image Generator', description: 'Create and edit images from text descriptions using AI models', category: 'Creative', version: '1.3.0', author: 'ArtForge Labs', installed: false, icon: 'image', rating: 5,
    capabilities: ['Text-to-image generation', 'Image editing and inpainting', 'Style transfer', 'Batch generation', 'Resolution upscaling'],
    requirements: ['API Key required', 'GPU recommended'],
    recentUpdates: [{ version: '1.3.0', date: '2024-12-17', note: 'Added SDXL Turbo support' }, { version: '1.2.0', date: '2024-11-25', note: 'Inpainting feature added' }],
    longDescription: 'Image Generator creates stunning visuals from text descriptions using state-of-the-art AI models. It supports style transfer, image editing, inpainting, batch generation, and resolution upscaling for professional-quality output.',
  },
  {
    id: '12', name: 'Database Manager', description: 'Manage databases with natural language queries and schema operations', category: 'Management', version: '1.1.2', author: 'DataForge', installed: false, icon: 'database', rating: 4,
    capabilities: ['Natural language to SQL', 'Schema visualization', 'Migration generation', 'Query optimization', 'Backup scheduling'],
    requirements: ['Database connection', 'Node.js 18+'],
    recentUpdates: [{ version: '1.1.2', date: '2024-12-13', note: 'Added PostgreSQL 16 support' }, { version: '1.1.0', date: '2024-11-18', note: 'Query optimization advisor' }],
    longDescription: 'Database Manager lets you interact with databases using natural language. It converts plain English to optimized SQL, visualizes schemas, generates migrations, and provides query optimization recommendations.',
  },
  {
    id: '13', name: 'API Tester', description: 'Test and validate REST/GraphQL APIs with automated test generation', category: 'DevOps', version: '2.0.1', author: 'QA Tools Co', installed: false, icon: 'send', rating: 4,
    capabilities: ['Automated test generation', 'REST and GraphQL support', 'Load testing', 'Response validation', 'Environment management'],
    requirements: ['API Key required', 'Node.js 18+'],
    recentUpdates: [{ version: '2.0.1', date: '2024-12-11', note: 'GraphQL mutation testing' }, { version: '2.0.0', date: '2024-11-30', note: 'Load testing feature added' }],
    longDescription: 'API Tester automates API testing for both REST and GraphQL endpoints. It generates test cases from OpenAPI specs, validates responses, performs load testing, and manages test environments for comprehensive API quality assurance.',
  },
  {
    id: '14', name: 'Git Assistant', description: 'Smart Git operations with conflict resolution and branch management', category: 'DevOps', version: '1.6.0', author: 'DevFlow', installed: false, icon: 'git', rating: 4,
    capabilities: ['Smart commit messages', 'Conflict resolution assistance', 'Branch management', 'PR description generation', 'Changelog from commits'],
    requirements: ['Git CLI', 'Node.js 18+'],
    recentUpdates: [{ version: '1.6.0', date: '2024-12-09', note: 'Auto-resolve simple merge conflicts' }, { version: '1.5.0', date: '2024-11-05', note: 'PR description generator' }],
    longDescription: 'Git Assistant streamlines your Git workflow with intelligent commit messages, merge conflict resolution, branch management, and automated PR descriptions. It helps maintain clean repository history and efficient collaboration.',
  },
  {
    id: '15', name: 'Docker Manager', description: 'Manage Docker containers, images, and compose stacks effortlessly', category: 'DevOps', version: '1.2.4', author: 'ContainerOps', installed: false, icon: 'container', rating: 3,
    capabilities: ['Container lifecycle management', 'Compose stack deployment', 'Image optimization', 'Resource monitoring', 'Log aggregation'],
    requirements: ['Docker Engine', 'Docker Compose v2'],
    recentUpdates: [{ version: '1.2.4', date: '2024-12-06', note: 'Added Docker Compose watch support' }, { version: '1.2.0', date: '2024-11-14', note: 'Image size optimization tool' }],
    longDescription: 'Docker Manager simplifies container orchestration with intuitive management of containers, images, and compose stacks. It includes resource monitoring, image optimization, and log aggregation for efficient container operations.',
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

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${star <= rating ? 'text-hermes-gold fill-hermes-gold' : 'text-hermes-border'}`}
        />
      ))}
    </div>
  )
}

type InstallState = 'idle' | 'installing' | 'installed'

export function SkillsPanel() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [skills, setSkills] = useState(MOCK_SKILLS)
  const [selectedSkill, setSelectedSkill] = useState<SkillData | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [installStates, setInstallStates] = useState<Record<string, InstallState>>({})
  const [installProgress, setInstallProgress] = useState<Record<string, number>>({})

  const filtered = skills.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'All' || s.category === category
    return matchesSearch && matchesCategory
  })

  const toggleInstall = useCallback((id: string) => {
    const skill = skills.find((s) => s.id === id)
    if (!skill) return

    if (skill.installed) {
      // Uninstall immediately
      setSkills((prev) =>
        prev.map((s) => s.id === id ? { ...s, installed: false } : s)
      )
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
    setDetailOpen(true)
  }

  const getInstallButton = (skill: SkillData) => {
    const state = installStates[skill.id] || 'idle'
    const isInstalled = skill.installed || state === 'installed'

    if (state === 'installing') {
      return (
        <div className="w-full">
          <div className="flex items-center gap-2 mb-1.5">
            <Loader2 className="w-3 h-3 animate-spin text-hermes-gold" />
            <span className="text-xs text-hermes-gold">Installing...</span>
            <span className="text-xs text-muted-foreground">{Math.round(installProgress[skill.id] || 0)}%</span>
          </div>
          <motion.div
            className="h-1.5 rounded-full bg-hermes-bg overflow-hidden"
          >
            <motion.div
              className="h-full rounded-full bg-hermes-gold"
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
          className="h-7 text-xs border-hermes-success/40 text-hermes-success"
        >
          <Check className="w-3 h-3 mr-1" /> Installed
        </Button>
      )
    }

    if (isInstalled) {
      return (
        <Button
          onClick={(e) => { e.stopPropagation(); toggleInstall(skill.id) }}
          size="sm"
          variant="outline"
          className="h-7 text-xs border-hermes-border text-hermes-success hover:text-hermes-error hover:border-hermes-error"
        >
          <Check className="w-3 h-3 mr-1" /> Installed
        </Button>
      )
    }

    return (
      <Button
        onClick={(e) => { e.stopPropagation(); toggleInstall(skill.id) }}
        size="sm"
        className="h-7 text-xs bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold"
      >
        <Download className="w-3 h-3 mr-1" /> Install
      </Button>
    )
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">Skills</h2>
        <Badge variant="outline" className="border-hermes-border text-muted-foreground">
          {skills.filter((s) => s.installed).length} installed
        </Badge>
      </div>

      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search skills..."
          className="pl-9 bg-hermes-bg border-hermes-border focus:border-hermes-bronze text-hermes-cornsilk placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex gap-1.5 mb-4 overflow-x-auto custom-scrollbar pb-1">
        {SKILL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              category === cat
                ? 'bg-hermes-gold text-hermes-bg'
                : 'bg-hermes-surface text-muted-foreground hover:text-hermes-cornsilk border border-hermes-border'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-1 sm:grid-cols-2 gap-3 auto-rows-min">
        {filtered.map((skill) => {
          const CategoryIcon = CATEGORY_ICONS[skill.category] || Sparkles
          return (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.15 }}
            >
              <Card
                className="bg-hermes-surface border-hermes-border hover:border-hermes-bronze/30 transition-colors cursor-pointer"
                onClick={() => openDetail(skill)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-hermes-bg border border-hermes-border flex items-center justify-center text-hermes-teal">
                        {getSkillIcon(skill.icon)}
                      </div>
                      <div>
                        <CardTitle className="text-sm text-hermes-gold">{skill.name}</CardTitle>
                        <CardDescription className="text-[10px]">v{skill.version} · {skill.author}</CardDescription>
                      </div>
                    </div>
                    <StarRating rating={skill.rating} />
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

      {/* Skill Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-hermes-surface border-hermes-border max-w-lg max-h-[85vh] overflow-y-auto custom-scrollbar">
          <AnimatePresence>
            {selectedSkill && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <DialogHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-hermes-bg border border-hermes-gold/30 flex items-center justify-center text-hermes-teal">
                        {getSkillIcon(selectedSkill.icon, 'w-6 h-6')}
                      </div>
                      <div>
                        <DialogTitle className="text-lg text-hermes-gold">{selectedSkill.name}</DialogTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">v{selectedSkill.version}</Badge>
                          <Badge variant="outline" className="text-[10px] border-hermes-border text-muted-foreground">{selectedSkill.author}</Badge>
                          <Badge variant="outline" className="text-[10px] border-hermes-gold/30 text-hermes-gold">{selectedSkill.category}</Badge>
                        </div>
                      </div>
                    </div>
                    <StarRating rating={selectedSkill.rating} />
                  </div>
                </DialogHeader>

                <div className="mt-4 space-y-5">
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

                  {/* Recent Updates */}
                  <div>
                    <h4 className="text-xs font-semibold text-hermes-gold uppercase tracking-wider mb-2">Recent Updates</h4>
                    <div className="space-y-2">
                      {selectedSkill.recentUpdates.map((update, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs">
                          <Clock className="w-3 h-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="text-hermes-teal font-mono">v{update.version}</span>
                            <span className="text-muted-foreground ml-2">{update.date}</span>
                            <p className="text-hermes-cornsilk mt-0.5">{update.note}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Install/Uninstall Button */}
                  <div className="pt-2 border-t border-hermes-border">
                    {getInstallButton(selectedSkill)}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  )
}

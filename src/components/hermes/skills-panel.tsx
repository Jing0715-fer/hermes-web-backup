'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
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
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const SKILL_CATEGORIES = ['All', 'Creative', 'Automation', 'Management', 'Analysis', 'Communication', 'Security']

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Creative: Palette,
  Automation: Cpu,
  Management: BarChart3,
  Analysis: Code,
  Communication: MessageSquare,
  Security: Shield,
}

const MOCK_SKILLS = [
  { id: '1', name: 'Code Generator', description: 'Generate production-ready code from natural language descriptions', category: 'Automation', version: '2.1.0', author: 'Nous Research', installed: true, icon: 'code' },
  { id: '2', name: 'Web Researcher', description: 'Deep web research with source verification and summarization', category: 'Analysis', version: '1.4.2', author: 'Hermes Community', installed: true, icon: 'globe' },
  { id: '3', name: 'Creative Writer', description: 'Generate creative content including stories, poems, and marketing copy', category: 'Creative', version: '3.0.1', author: 'Nous Research', installed: false, icon: 'palette' },
  { id: '4', name: 'Data Analyst', description: 'Analyze datasets, create visualizations, and generate insights', category: 'Analysis', version: '1.8.0', author: 'DataOps Team', installed: true, icon: 'chart' },
  { id: '5', name: 'Task Manager', description: 'Break down complex tasks into manageable steps and track progress', category: 'Management', version: '2.3.0', author: 'Productivity Hub', installed: false, icon: 'list' },
  { id: '6', name: 'Email Composer', description: 'Draft professional emails with proper tone and formatting', category: 'Communication', version: '1.2.0', author: 'Hermes Community', installed: false, icon: 'mail' },
  { id: '7', name: 'Security Scanner', description: 'Scan code and configs for security vulnerabilities', category: 'Security', version: '1.0.5', author: 'SecureLab', installed: false, icon: 'shield' },
  { id: '8', name: 'Doc Generator', description: 'Generate documentation from code comments and structure', category: 'Automation', version: '2.0.0', author: 'DevTools Inc', installed: true, icon: 'file' },
  { id: '9', name: 'Translation Pro', description: 'Translate content between 50+ languages with context awareness', category: 'Communication', version: '1.5.3', author: 'LinguaAI', installed: false, icon: 'globe' },
  { id: '10', name: 'Prompt Engineer', description: 'Craft and optimize prompts for better AI responses', category: 'Creative', version: '2.2.0', author: 'Nous Research', installed: false, icon: 'sparkle' },
]

function getSkillIcon(icon: string) {
  switch (icon) {
    case 'code': return <Code className="w-5 h-5" />
    case 'globe': return <Globe className="w-5 h-5" />
    case 'palette': return <Palette className="w-5 h-5" />
    case 'chart': return <BarChart3 className="w-5 h-5" />
    case 'list': return <BarChart3 className="w-5 h-5" />
    case 'mail': return <MessageSquare className="w-5 h-5" />
    case 'shield': return <Shield className="w-5 h-5" />
    case 'file': return <FileText className="w-5 h-5" />
    case 'sparkle': return <Sparkles className="w-5 h-5" />
    default: return <Sparkles className="w-5 h-5" />
  }
}

export function SkillsPanel() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [skills, setSkills] = useState(MOCK_SKILLS)

  const filtered = skills.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'All' || s.category === category
    return matchesSearch && matchesCategory
  })

  const toggleInstall = (id: string) => {
    setSkills((prev) =>
      prev.map((s) => s.id === id ? { ...s, installed: !s.installed } : s)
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
              <Card className="bg-hermes-surface border-hermes-border hover:border-hermes-bronze/30 transition-colors">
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
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{skill.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px] border-hermes-border text-hermes-teal">
                      <CategoryIcon className="w-3 h-3 mr-1" />
                      {skill.category}
                    </Badge>
                    <Button
                      onClick={() => toggleInstall(skill.id)}
                      size="sm"
                      variant={skill.installed ? 'outline' : 'default'}
                      className={`h-7 text-xs ${
                        skill.installed
                          ? 'border-hermes-border text-hermes-success hover:text-hermes-error hover:border-hermes-error'
                          : 'bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold'
                      }`}
                    >
                      {skill.installed ? (
                        <><Check className="w-3 h-3 mr-1" /> Installed</>
                      ) : (
                        <><Download className="w-3 h-3 mr-1" /> Install</>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

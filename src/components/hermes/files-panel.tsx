'use client'

import { useState, useCallback, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FolderOpen,
  File,
  FileCode,
  FileText,
  ChevronRight,
  ChevronDown,
  Folder,
  Search,
  Eye,
  RefreshCw,
  Upload,
  Plus,
  Copy,
  Trash2,
  ArrowUpDown,
  Download,
  Braces,
  Paintbrush,
  Image as ImageIcon,
  Database,
  FolderPlus,
  Check,
  X,
  Home,
  Clock,
  Hash,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import type { FileNode } from '@/lib/store'
import { useI18n } from '@/lib/i18n'

// ─── Mock Data ───────────────────────────────────────────────

const MOCK_FILE_TREE: FileNode[] = [
  {
    name: 'src',
    path: '/src',
    type: 'directory',
    children: [
      {
        name: 'app',
        path: '/src/app',
        type: 'directory',
        children: [
          { name: 'layout.tsx', path: '/src/app/layout.tsx', type: 'file', size: 1200, modified: '2h ago' },
          { name: 'page.tsx', path: '/src/app/page.tsx', type: 'file', size: 3400, modified: '1h ago' },
          { name: 'globals.css', path: '/src/app/globals.css', type: 'file', size: 2100, modified: '3h ago' },
          {
            name: 'api',
            path: '/src/app/api',
            type: 'directory',
            children: [
              { name: 'chat', path: '/src/app/api/chat', type: 'directory', children: [
                { name: 'route.ts', path: '/src/app/api/chat/route.ts', type: 'file', size: 1800, modified: '4h ago' },
              ]},
              { name: 'sessions', path: '/src/app/api/sessions', type: 'directory', children: [
                { name: 'route.ts', path: '/src/app/api/sessions/route.ts', type: 'file', size: 900, modified: '4h ago' },
              ]},
            ],
          },
        ],
      },
      {
        name: 'components',
        path: '/src/components',
        type: 'directory',
        children: [
          {
            name: 'hermes',
            path: '/src/components/hermes',
            type: 'directory',
            children: [
              { name: 'sidebar.tsx', path: '/src/components/hermes/sidebar.tsx', type: 'file', size: 4500, modified: '30m ago' },
              { name: 'chat-panel.tsx', path: '/src/components/hermes/chat-panel.tsx', type: 'file', size: 8200, modified: '15m ago' },
              { name: 'command-palette.tsx', path: '/src/components/hermes/command-palette.tsx', type: 'file', size: 3600, modified: '5m ago' },
              { name: 'notification-center.tsx', path: '/src/components/hermes/notification-center.tsx', type: 'file', size: 2800, modified: '10m ago' },
            ],
          },
          { name: 'ui', path: '/src/components/ui', type: 'directory', children: [
            { name: 'button.tsx', path: '/src/components/ui/button.tsx', type: 'file', size: 2400, modified: '1d ago' },
            { name: 'card.tsx', path: '/src/components/ui/card.tsx', type: 'file', size: 1800, modified: '1d ago' },
            { name: 'command.tsx', path: '/src/components/ui/command.tsx', type: 'file', size: 3200, modified: '1d ago' },
          ]},
        ],
      },
      {
        name: 'lib',
        path: '/src/lib',
        type: 'directory',
        children: [
          { name: 'store.ts', path: '/src/lib/store.ts', type: 'file', size: 5600, modified: '2h ago' },
          { name: 'utils.ts', path: '/src/lib/utils.ts', type: 'file', size: 400, modified: '1d ago' },
          { name: 'db.ts', path: '/src/lib/db.ts', type: 'file', size: 200, modified: '1d ago' },
        ],
      },
      {
        name: 'hooks',
        path: '/src/hooks',
        type: 'directory',
        children: [
          { name: 'use-keyboard-shortcuts.ts', path: '/src/hooks/use-keyboard-shortcuts.ts', type: 'file', size: 1800, modified: '5m ago' },
        ],
      },
    ],
  },
  { name: 'prisma', path: '/prisma', type: 'directory', children: [
    { name: 'schema.prisma', path: '/prisma/schema.prisma', type: 'file', size: 1400, modified: '6h ago' },
  ]},
  { name: 'public', path: '/public', type: 'directory', children: [
    { name: 'logo.svg', path: '/public/logo.svg', type: 'file', size: 2400, modified: '1w ago' },
    { name: 'hero.png', path: '/public/hero.png', type: 'file', size: 128000, modified: '3d ago' },
  ]},
  { name: 'package.json', path: '/package.json', type: 'file', size: 1200, modified: '1d ago' },
  { name: 'tsconfig.json', path: '/tsconfig.json', type: 'file', size: 600, modified: '3d ago' },
  { name: 'README.md', path: '/README.md', type: 'file', size: 3200, modified: '2d ago' },
  { name: 'next.config.ts', path: '/next.config.ts', type: 'file', size: 300, modified: '5d ago' },
  { name: '.env.local', path: '/.env.local', type: 'file', size: 150, modified: '1w ago' },
]

// ─── Sort Type ───────────────────────────────────────────────

type SortOption = 'name-asc' | 'name-desc' | 'size-desc' | 'size-asc' | 'modified-new' | 'modified-old' | 'type'

const SORT_LABELS: Record<SortOption, string> = {
  'name-asc': 'files.sortNameAsc',
  'name-desc': 'files.sortNameDesc',
  'size-desc': 'files.sortSizeDesc',
  'size-asc': 'files.sortSizeAsc',
  'modified-new': 'files.sortModifiedNew',
  'modified-old': 'files.sortModifiedOld',
  'type': 'files.sortType',
}

// ─── Helpers ─────────────────────────────────────────────────

/** Format bytes into human-readable string */
function formatFileSize(bytes?: number): string {
  if (!bytes) return ''
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

/** Get file extension from name */
function getExtension(name: string): string {
  return name.split('.').pop()?.toLowerCase() || ''
}

/** Enhanced file icon based on extension */
function getFileIcon(name: string) {
  const ext = getExtension(name)
  const iconClass = 'w-4 h-4' // file icons stay w-4 h-4

  // .tsx, .jsx → FileCode (teal)
  if (['tsx', 'jsx'].includes(ext))
    return <FileCode className={`${iconClass} text-hermes-teal`} />
  // .ts, .js → FileCode (blue)
  if (['ts', 'js'].includes(ext))
    return <FileCode className={`${iconClass} text-blue-400`} />
  // .json → Braces (yellow)
  if (ext === 'json')
    return <Braces className={`${iconClass} text-yellow-400`} />
  // .md → FileText (white)
  if (ext === 'md')
    return <FileText className={`${iconClass} text-white`} />
  // .css, .scss → Paintbrush (purple)
  if (['css', 'scss', 'less'].includes(ext))
    return <Paintbrush className={`${iconClass} text-purple-400`} />
  // .svg, .png, .jpg → Image (green)
  if (['svg', 'png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext))
    return <ImageIcon className={`${iconClass} text-green-400`} />
  // .prisma → Database (orange)
  if (ext === 'prisma')
    return <Database className={`${iconClass} text-orange-400`} />
  // .env files → File (warning color)
  if (name.startsWith('.env'))
    return <File className={`${iconClass} text-hermes-warning`} />
  // Default → File (gray)
  return <File className={`${iconClass} text-muted-foreground`} />
}

/** Get color class for file extension (for small label) */
function getExtensionLabel(name: string): { text: string; bg: string } | null {
  const ext = getExtension(name)
  if (!ext || ext === name) return null
  const map: Record<string, { text: string; bg: string }> = {
    tsx: { text: 'text-hermes-teal', bg: 'bg-hermes-teal/10' },
    ts: { text: 'text-blue-400', bg: 'bg-blue-400/10' },
    jsx: { text: 'text-hermes-teal', bg: 'bg-hermes-teal/10' },
    js: { text: 'text-blue-400', bg: 'bg-blue-400/10' },
    json: { text: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    css: { text: 'text-purple-400', bg: 'bg-purple-400/10' },
    scss: { text: 'text-purple-400', bg: 'bg-purple-400/10' },
    md: { text: 'text-white', bg: 'bg-white/10' },
    prisma: { text: 'text-orange-400', bg: 'bg-orange-400/10' },
    svg: { text: 'text-green-400', bg: 'bg-green-400/10' },
    png: { text: 'text-green-400', bg: 'bg-green-400/10' },
  }
  return map[ext] || null
}

// Flatten all files into a flat list for search/sort
function flattenFiles(
  nodes: FileNode[],
  prefix = ''
): { name: string; path: string; size?: number; modified?: string; type: 'file' | 'directory' }[] {
  const result: { name: string; path: string; size?: number; modified?: string; type: 'file' | 'directory' }[] = []
  for (const node of nodes) {
    result.push({ name: node.name, path: node.path, size: node.size, modified: node.modified, type: node.type })
    if (node.type === 'directory' && node.children) {
      result.push(...flattenFiles(node.children, prefix + node.name + '/'))
    }
  }
  return result
}

/** Count folders and files in a tree */
function countTree(nodes: FileNode[]): { folders: number; files: number } {
  let folders = 0
  let files = 0
  function walk(list: FileNode[]) {
    for (const n of list) {
      if (n.type === 'directory') {
        folders++
        if (n.children) walk(n.children)
      } else {
        files++
      }
    }
  }
  walk(nodes)
  return { folders, files }
}

// ─── FileTreeNode Component ──────────────────────────────────

function FileTreeNode({
  node,
  depth = 0,
  onFileSelect,
  selectedPath,
  onDeleteFile,
  onNavigateToFolder,
}: {
  node: FileNode
  depth?: number
  onFileSelect: (path: string) => void
  selectedPath: string | null
  onDeleteFile: (path: string, name: string) => void
  onNavigateToFolder: (path: string) => void
}) {
  const [expanded, setExpanded] = useState(depth < 2)
  const [hovered, setHovered] = useState(false)
  const isDirectory = node.type === 'directory'
  const isSelected = !isDirectory && selectedPath === node.path

  const handleCopyPath = useCallback(() => {
    navigator.clipboard.writeText(node.path)
    toast.success('Path copied', { description: node.path })
  }, [node.path])

  const handleDownload = useCallback(() => {
    // Simulate download by creating a blob with mock content
    const content = `// Contents of ${node.name}\n// Size: ${formatFileSize(node.size)}\n`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = node.name
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Download started', { description: node.name })
  }, [node.name, node.size])

  return (
    <div>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`w-full flex items-center gap-1.5 py-2 px-2 rounded transition-all duration-150 text-left cursor-pointer group ${
          isSelected
            ? 'bg-hermes-gold/10 border-l-2 border-l-hermes-gold border border-hermes-bronze/30'
            : 'hover:bg-hermes-surface/50 hover:border-l-2 hover:border-l-hermes-gold/30 border border-l-2 border-l-transparent'
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {/* Chevron or spacer */}
        {isDirectory ? (
          <button
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded) }}
            className="flex-shrink-0 cursor-pointer"
          >
            {expanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            )}
          </button>
        ) : (
          <span className="w-3.5 flex-shrink-0" />
        )}

        {/* Icon */}
        {isDirectory ? (
          expanded ? (
            <FolderOpen className="w-5 h-5 text-hermes-gold flex-shrink-0 drop-shadow-[0_0_4px_rgba(255,215,0,0.3)]" />
          ) : (
            <Folder className="w-5 h-5 text-hermes-gold flex-shrink-0 drop-shadow-[0_0_4px_rgba(255,215,0,0.3)]" />
          )
        ) : (
          getFileIcon(node.name)
        )}

        {/* Name */}
        <button
          onClick={() => {
            if (isDirectory) {
              setExpanded(!expanded)
              onNavigateToFolder(node.path)
            } else {
              onFileSelect(node.path)
            }
          }}
          className="flex-1 min-w-0 cursor-pointer text-left"
        >
          <span className={`text-sm truncate ${isSelected ? 'text-hermes-gold font-medium' : 'text-hermes-cornsilk'}`}>
            {node.name}
          </span>
        </button>

        {/* File metadata: modified + size */}
        {!isDirectory && (
          <div className="ml-auto flex items-center gap-2 flex-shrink-0">
            {node.modified && (
              <span className="text-[9px] text-muted-foreground/60 hidden sm:inline-flex items-center gap-0.5">
                <Clock className="w-2.5 h-2.5" />
                {node.modified}
              </span>
            )}
            {node.size && (
              <span className="text-[10px] text-muted-foreground/50">
                {formatFileSize(node.size)}
              </span>
            )}
          </div>
        )}

        {/* Folder: child count */}
        {isDirectory && node.children && (
          <div className="ml-auto flex items-center gap-1 flex-shrink-0">
            <Badge variant="outline" className="text-[8px] border-hermes-border/50 text-muted-foreground/60 h-3.5 px-1">
              {node.children.length}
            </Badge>
          </div>
        )}

        {/* File Actions (hover-revealed) */}
        {!isDirectory && hovered && (
          <div className="flex items-center gap-0.5 ml-1 flex-shrink-0">
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 text-muted-foreground hover:text-hermes-cornsilk cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); handleCopyPath() }}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-[10px]">Copy Path</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 text-muted-foreground hover:text-hermes-teal cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); handleDownload() }}
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-[10px]">Download</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 text-muted-foreground hover:text-red-400 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); onDeleteFile(node.path, node.name) }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-[10px]">Delete</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
      </div>

      {/* Children */}
      {isDirectory && expanded && node.children && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          {node.children.map((child) => (
            <FileTreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              onFileSelect={onFileSelect}
              selectedPath={selectedPath}
              onDeleteFile={onDeleteFile}
              onNavigateToFolder={onNavigateToFolder}
            />
          ))}
        </motion.div>
      )}
    </div>
  )
}

// ─── Main Panel ──────────────────────────────────────────────

export function FilesPanel() {
  const { t } = useI18n()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOption>('name-asc')
  const [currentPath, setCurrentPath] = useState<string>('/')
  const [deleteTarget, setDeleteTarget] = useState<{ path: string; name: string } | null>(null)
  const [showNewDialog, setShowNewDialog] = useState<'file' | 'folder' | null>(null)
  const [newItemName, setNewItemName] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Local mutable tree for adding/removing items
  const [fileTree, setFileTree] = useState<FileNode[]>(MOCK_FILE_TREE)

  const allFiles = useMemo(() => flattenFiles(fileTree), [fileTree])

  const filteredFiles = useMemo(() => {
    let files = allFiles.filter((f) => f.type === 'file')
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      files = files.filter(
        (f) => f.name.toLowerCase().includes(query) || f.path.toLowerCase().includes(query)
      )
    }
    return files
  }, [searchQuery, allFiles])

  const sortedFiles = useMemo(() => {
    const files = [...filteredFiles]
    switch (sortBy) {
      case 'name-asc':
        return files.sort((a, b) => a.name.localeCompare(b.name))
      case 'name-desc':
        return files.sort((a, b) => b.name.localeCompare(a.name))
      case 'size-desc':
        return files.sort((a, b) => (b.size || 0) - (a.size || 0))
      case 'size-asc':
        return files.sort((a, b) => (a.size || 0) - (b.size || 0))
      case 'modified-new':
        // Sort by modified string — mock values like "5m ago", "1h ago" etc.
        // We'll use a simple heuristic: smaller unit = more recent
        return files.sort((a, b) => {
          const order = (s?: string) => {
            if (!s) return 100
            if (s.includes('m ago')) return parseInt(s) || 1
            if (s.includes('h ago')) return (parseInt(s) || 1) * 60
            if (s.includes('d ago')) return (parseInt(s) || 1) * 1440
            if (s.includes('w ago')) return (parseInt(s) || 1) * 10080
            return 100
          }
          return order(a.modified) - order(b.modified)
        })
      case 'modified-old':
        return files.sort((a, b) => {
          const order = (s?: string) => {
            if (!s) return 100
            if (s.includes('m ago')) return parseInt(s) || 1
            if (s.includes('h ago')) return (parseInt(s) || 1) * 60
            if (s.includes('d ago')) return (parseInt(s) || 1) * 1440
            if (s.includes('w ago')) return (parseInt(s) || 1) * 10080
            return 100
          }
          return order(b.modified) - order(a.modified)
        })
      case 'type': {
        // Sort by extension, folders first
        return files.sort((a, b) => {
          const extA = getExtension(a.name)
          const extB = getExtension(b.name)
          return extA.localeCompare(extB) || a.name.localeCompare(b.name)
        })
      }
      default:
        return files
    }
  }, [filteredFiles, sortBy])

  const { folders: totalFolders, files: totalFiles } = useMemo(() => countTree(fileTree), [fileTree])
  const totalSize = allFiles.filter(f => f.type === 'file').reduce((sum, f) => sum + (f.size || 0), 0)

  const handleFileSelect = useCallback((path: string) => {
    setSelectedPath(path)
    document.dispatchEvent(new CustomEvent('hermes:file-select', { detail: { path } }))
  }, [])

  const handleNavigateToFolder = useCallback((path: string) => {
    setCurrentPath(path)
  }, [])

  const handleDeleteFile = useCallback((path: string, name: string) => {
    setDeleteTarget({ path, name })
  }, [])

  const confirmDelete = useCallback(() => {
    if (!deleteTarget) return
    // Remove from tree
    function removeFromTree(nodes: FileNode[]): FileNode[] {
      return nodes.filter(n => n.path !== deleteTarget.path).map(n => {
        if (n.children) return { ...n, children: removeFromTree(n.children) }
        return n
      })
    }
    setFileTree(prev => removeFromTree(prev))
    if (selectedPath === deleteTarget.path) setSelectedPath(null)
    toast.success('File deleted', { description: deleteTarget.name })
    setDeleteTarget(null)
  }, [deleteTarget, selectedPath])

  const handleCreateNew = useCallback(() => {
    if (!newItemName.trim()) return
    const isFile = showNewDialog === 'file'
    const newNode: FileNode = isFile
      ? { name: newItemName, path: `/${newItemName}`, type: 'file', size: 0, modified: 'just now' }
      : { name: newItemName, path: `/${newItemName}`, type: 'directory', children: [] }

    // For simplicity, add to root level
    setFileTree(prev => [...prev, newNode])
    toast.success(isFile ? 'File created' : 'Folder created', { description: newItemName })
    setNewItemName('')
    setShowNewDialog(null)
  }, [newItemName, showNewDialog])

  const handleUpload = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    for (const file of Array.from(files)) {
      const newNode: FileNode = {
        name: file.name,
        path: `/${file.name}`,
        type: 'file',
        size: file.size,
        modified: 'just now',
      }
      setFileTree(prev => [...prev, newNode])
      toast.success('File uploaded', { description: `${file.name} (${formatFileSize(file.size)})` })
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [])

  // Breadcrumb segments from currentPath
  const breadcrumbSegments = useMemo(() => {
    const parts = currentPath.split('/').filter(Boolean)
    return [
      { name: 'my-project', path: '/' },
      ...parts.map((part, i) => ({
        name: part,
        path: '/' + parts.slice(0, i + 1).join('/'),
      })),
    ]
  }, [currentPath])

  return (
    <div className="h-full flex flex-col p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-hermes-gold">{t('files.title')}</h2>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-hermes-gold h-7 w-7 p-0 cursor-pointer transition-colors duration-200"
            onClick={() => { setFileTree(MOCK_FILE_TREE); setCurrentPath('/'); toast.success(t('files.filesRefreshed')) }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-1 mb-2 text-xs text-muted-foreground flex-wrap">
        {breadcrumbSegments.map((seg, i) => (
          <div key={seg.path} className="flex items-center gap-1">
            {i === 0 && <Home className="w-3 h-3 text-hermes-gold flex-shrink-0" />}
            {i > 0 && <ChevronRight className="w-2.5 h-2.5 text-muted-foreground/40 flex-shrink-0" />}
            <button
              onClick={() => { setCurrentPath(seg.path); setSearchQuery('') }}
              className={`hover:text-hermes-gold transition-colors cursor-pointer ${
                i === breadcrumbSegments.length - 1 ? 'text-hermes-cornsilk font-medium' : ''
              }`}
            >
              {seg.name}
            </button>
          </div>
        ))}
        <div className="flex items-center gap-1 ml-auto">
          <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground h-4">
            <Folder className="w-2.5 h-2.5 mr-0.5 text-hermes-gold" />
            {totalFolders}
          </Badge>
          <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground h-4">
            <Hash className="w-2.5 h-2.5 mr-0.5 text-hermes-teal" />
            {totalFiles}
          </Badge>
          <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground h-4">
            {formatFileSize(totalSize)}
          </Badge>
        </div>
      </div>

      {/* Action buttons row: New File, New Folder, Upload */}
      <div className="flex items-center gap-1.5 mb-3">
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-hermes-cornsilk hover:text-hermes-gold h-7 text-[10px] gap-1 cursor-pointer transition-colors duration-200 hover-lift press-effect"
                onClick={() => { setShowNewDialog('file'); setNewItemName('') }}
              >
                <Plus className="w-3 h-3" /> {t('files.newFile')}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('files.createFile')}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-hermes-cornsilk hover:text-hermes-gold h-7 text-[10px] gap-1 cursor-pointer transition-colors duration-200 hover-lift press-effect"
                onClick={() => { setShowNewDialog('folder'); setNewItemName('') }}
              >
                <FolderPlus className="w-3 h-3" /> {t('files.newFolder')}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('files.createFolder')}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-hermes-cornsilk hover:text-hermes-gold h-7 text-[10px] gap-1 cursor-pointer transition-colors duration-200 hover-lift press-effect"
                onClick={handleUpload}
              >
                <Upload className="w-3 h-3" /> {t('files.upload')}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t('files.upload')}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          onChange={handleFileUpload}
        />
      </div>

      {/* Search + Sort */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('files.searchFiles')}
            className="bg-hermes-bg border-hermes-border text-hermes-cornsilk text-xs h-8 pl-8 pr-7"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-hermes-cornsilk cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger className="w-[150px] h-8 text-xs bg-hermes-bg border-hermes-border text-hermes-cornsilk">
            <ArrowUpDown className="w-3 h-3 mr-1 flex-shrink-0" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-hermes-surface border-hermes-border">
            {(Object.entries(SORT_LABELS) as [SortOption, string][]).map(([value, label]) => (
              <SelectItem key={value} value={value} className="text-hermes-cornsilk text-xs">
                {t(label)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
        {searchQuery.trim() ? (
          // Search results view — flat sorted list
          <div className="space-y-0.5">
            {sortedFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <Search className="w-6 h-6 text-hermes-border" />
                <p className="text-xs text-muted-foreground">{t('files.noFilesSearch', { query: searchQuery })}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[10px] text-hermes-teal hover:text-hermes-gold h-6 cursor-pointer"
                  onClick={() => setSearchQuery('')}
                >
                  {t('files.clearSearch')}
                </Button>
              </div>
            ) : (
              <>
                <p className="text-[10px] text-muted-foreground px-2 pb-2">
                  {t('files.filesFoundCount', { count: sortedFiles.length, plural: sortedFiles.length !== 1 ? 's' : '' })}
                </p>
                {sortedFiles.map((file) => (
                  <div
                    key={file.path}
                    onClick={() => handleFileSelect(file.path)}
                    className={`w-full flex items-center gap-2 py-2 px-2 rounded transition-all duration-150 cursor-pointer group ${
                      selectedPath === file.path
                        ? 'bg-hermes-gold/10 border-l-2 border-l-hermes-gold border border-hermes-bronze/30'
                        : 'hover:bg-hermes-surface/50 hover:border-l-2 hover:border-l-hermes-gold/30 border border-l-2 border-l-transparent'
                    }`}
                  >
                    {getFileIcon(file.name)}
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-hermes-cornsilk truncate">{file.name}</div>
                      <div className="text-[9px] text-muted-foreground/60 font-mono truncate">{file.path}</div>
                    </div>
                    {file.modified && (
                      <span className="text-[9px] text-muted-foreground/60 flex-shrink-0 hidden sm:inline-flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {file.modified}
                      </span>
                    )}
                    {file.size && (
                      <span className="text-[9px] text-muted-foreground/50 flex-shrink-0">
                        {formatFileSize(file.size)}
                      </span>
                    )}
                    {/* Extension badge */}
                    {(() => {
                      const label = getExtensionLabel(file.name)
                      if (!label) return null
                      const ext = getExtension(file.name)
                      return (
                        <Badge variant="outline" className={`text-[8px] h-4 px-1 border-0 ${label.bg} ${label.text}`}>
                          {ext}
                        </Badge>
                      )
                    })()}
                    {/* Hover actions */}
                    <div className="hidden group-hover:flex items-center gap-0.5 ml-1 flex-shrink-0">
                      <TooltipProvider delayDuration={300}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0 text-muted-foreground hover:text-hermes-cornsilk cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation()
                                navigator.clipboard.writeText(file.path)
                                toast.success('Path copied', { description: file.path })
                              }}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-[10px]">Copy Path</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0 text-muted-foreground hover:text-red-400 cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteFile(file.path, file.name)
                              }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-[10px]">Delete</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        ) : (
          // Tree view
          <AnimatePresence>
            {fileTree.map((node) => (
              <FileTreeNode
                key={node.path}
                node={node}
                onFileSelect={handleFileSelect}
                selectedPath={selectedPath}
                onDeleteFile={handleDeleteFile}
                onNavigateToFolder={handleNavigateToFolder}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Footer hint */}
      <div className="mt-3 p-2.5 rounded-lg border border-hermes-border bg-hermes-bg/50">
        <div className="flex items-center gap-2">
          <Eye className="w-3.5 h-3.5 text-hermes-teal" />
          <p className="text-[10px] text-muted-foreground">
            Click a file to preview &bull; Use <span className="text-hermes-teal font-mono">@file</span> in chat to reference &bull; Hover for actions
          </p>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <AlertDialogContent className="bg-hermes-surface border-hermes-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-hermes-cornsilk">{t('files.deleteFile')}</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete <span className="text-hermes-gold font-medium">{deleteTarget?.name}</span>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-hermes-bg border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* New File/Folder Dialog */}
      <AlertDialog open={!!showNewDialog} onOpenChange={(open) => { if (!open) { setShowNewDialog(null); setNewItemName('') } }}>
        <AlertDialogContent className="bg-hermes-surface border-hermes-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-hermes-cornsilk">
              Create New {showNewDialog === 'file' ? 'File' : 'Folder'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Enter the name for the new {showNewDialog === 'file' ? 'file' : 'folder'}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder={showNewDialog === 'file' ? 'e.g., component.tsx' : 'e.g., utils'}
            className="bg-hermes-bg border-hermes-border text-hermes-cornsilk text-sm"
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreateNew() }}
            autoFocus
          />
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-hermes-bg border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCreateNew}
              disabled={!newItemName.trim()}
              className="bg-hermes-gold hover:bg-hermes-gold/90 text-black cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Check className="w-3.5 h-3.5 mr-1" />
              Create
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

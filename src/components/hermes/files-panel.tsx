'use client'

import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FolderOpen,
  File,
  FileCode,
  FileText,
  ChevronRight,
  ChevronDown,
  Folder,
  FolderTree,
  Search,
  Eye,
  RefreshCw,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { FileNode } from '@/lib/store'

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
  { name: 'package.json', path: '/package.json', type: 'file', size: 1200, modified: '1d ago' },
  { name: 'tsconfig.json', path: '/tsconfig.json', type: 'file', size: 600, modified: '3d ago' },
  { name: 'README.md', path: '/README.md', type: 'file', size: 3200, modified: '2d ago' },
  { name: 'next.config.ts', path: '/next.config.ts', type: 'file', size: 300, modified: '5d ago' },
  { name: '.env.local', path: '/.env.local', type: 'file', size: 150, modified: '1w ago' },
]

function getFileIcon(name: string) {
  const ext = name.split('.').pop()?.toLowerCase()
  if (['tsx', 'ts', 'jsx', 'js'].includes(ext || '')) return <FileCode className="w-4 h-4 text-hermes-teal" />
  if (['css', 'scss', 'less'].includes(ext || '')) return <FileCode className="w-4 h-4 text-purple-400" />
  if (['md', 'txt', 'log'].includes(ext || '')) return <FileText className="w-4 h-4 text-muted-foreground" />
  if (['png', 'jpg', 'svg', 'gif'].includes(ext || '')) return <FileText className="w-4 h-4 text-green-400" />
  if (['json', 'yaml', 'yml', 'toml'].includes(ext || '')) return <FileCode className="w-4 h-4 text-hermes-amber" />
  if (name.startsWith('.env')) return <File className="w-4 h-4 text-hermes-warning" />
  return <File className="w-4 h-4 text-muted-foreground" />
}

function getFileExtensionColor(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase()
  if (['tsx', 'ts'].includes(ext || '')) return 'text-hermes-teal'
  if (['jsx', 'js'].includes(ext || '')) return 'text-hermes-amber'
  if (['css', 'scss'].includes(ext || '')) return 'text-purple-400'
  if (['md'].includes(ext || '')) return 'text-muted-foreground'
  if (['json'].includes(ext || '')) return 'text-hermes-amber'
  return 'text-muted-foreground'
}

// Collect all files into a flat list for search
function flattenFiles(nodes: FileNode[], prefix = ''): { name: string; path: string; size?: number; modified?: string }[] {
  const result: { name: string; path: string; size?: number; modified?: string }[] = []
  for (const node of nodes) {
    if (node.type === 'file') {
      result.push({ name: node.name, path: node.path, size: node.size, modified: node.modified })
    }
    if (node.type === 'directory' && node.children) {
      result.push(...flattenFiles(node.children, prefix + node.name + '/'))
    }
  }
  return result
}

function FileTreeNode({
  node,
  depth = 0,
  onFileSelect,
  selectedPath,
}: {
  node: FileNode
  depth?: number
  onFileSelect: (path: string) => void
  selectedPath: string | null
}) {
  const [expanded, setExpanded] = useState(depth < 2)
  const isDirectory = node.type === 'directory'
  const isSelected = !isDirectory && selectedPath === node.path

  return (
    <div>
      <button
        onClick={() => {
          if (isDirectory) setExpanded(!expanded)
          else onFileSelect(node.path)
        }}
        className={`w-full flex items-center gap-1.5 py-1 px-2 rounded transition-all duration-150 text-left ${
          isSelected
            ? 'bg-hermes-gold/10 border border-hermes-bronze/30'
            : 'hover:bg-hermes-surface/50 border border-transparent'
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {isDirectory ? (
          expanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
          )
        ) : (
          <span className="w-3.5" />
        )}
        {isDirectory ? (
          expanded ? (
            <FolderOpen className="w-4 h-4 text-hermes-amber flex-shrink-0" />
          ) : (
            <Folder className="w-4 h-4 text-hermes-amber flex-shrink-0" />
          )
        ) : (
          getFileIcon(node.name)
        )}
        <span className={`text-sm truncate ${isSelected ? 'text-hermes-gold font-medium' : 'text-hermes-cornsilk'}`}>{node.name}</span>
        {!isDirectory && (
          <div className="ml-auto flex items-center gap-2 flex-shrink-0">
            {node.modified && (
              <span className="text-[9px] text-muted-foreground/60">{node.modified}</span>
            )}
            {node.size && (
              <span className="text-[10px] text-muted-foreground/50">
                {(node.size / 1024).toFixed(1)}KB
              </span>
            )}
          </div>
        )}
      </button>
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
            />
          ))}
        </motion.div>
      )}
    </div>
  )
}

export function FilesPanel() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPath, setSelectedPath] = useState<string | null>(null)

  const allFiles = useMemo(() => flattenFiles(MOCK_FILE_TREE), [])

  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return []
    const query = searchQuery.toLowerCase()
    return allFiles.filter(
      (f) => f.name.toLowerCase().includes(query) || f.path.toLowerCase().includes(query)
    )
  }, [searchQuery, allFiles])

  const handleFileSelect = useCallback((path: string) => {
    setSelectedPath(path)
    // Dispatch event for FilePreviewPanel in page.tsx
    document.dispatchEvent(new CustomEvent('hermes:file-select', { detail: { path } }))
  }, [])

  const totalFiles = allFiles.length
  const totalSize = allFiles.reduce((sum, f) => sum + (f.size || 0), 0)

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-hermes-gold">File Browser</h2>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-hermes-gold h-7 w-7 p-0">
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
        <FolderOpen className="w-3.5 h-3.5" />
        <span>/my-project</span>
        <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground h-4">
          {totalFiles} files
        </Badge>
        <Badge variant="outline" className="text-[9px] border-hermes-border text-muted-foreground h-4">
          {(totalSize / 1024).toFixed(1)}KB
        </Badge>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search files..."
          className="bg-hermes-bg border-hermes-border text-hermes-cornsilk text-xs h-8 pl-8"
        />
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
        {searchQuery.trim() ? (
          // Search results view
          <div className="space-y-0.5">
            {filteredFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <Search className="w-6 h-6 text-hermes-border" />
                <p className="text-xs text-muted-foreground">No files found for &ldquo;{searchQuery}&rdquo;</p>
              </div>
            ) : (
              <>
                <p className="text-[10px] text-muted-foreground px-2 pb-2">
                  {filteredFiles.length} file{filteredFiles.length !== 1 ? 's' : ''} found
                </p>
                {filteredFiles.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => handleFileSelect(file.path)}
                    className={`w-full flex items-center gap-2 py-1.5 px-2 rounded transition-colors text-left ${
                      selectedPath === file.path
                        ? 'bg-hermes-gold/10 border border-hermes-bronze/30'
                        : 'hover:bg-hermes-surface/50 border border-transparent'
                    }`}
                  >
                    {getFileIcon(file.name)}
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-hermes-cornsilk truncate">{file.name}</div>
                      <div className="text-[9px] text-muted-foreground/60 font-mono truncate">{file.path}</div>
                    </div>
                    {file.size && (
                      <span className="text-[9px] text-muted-foreground/50 flex-shrink-0">
                        {(file.size / 1024).toFixed(1)}KB
                      </span>
                    )}
                  </button>
                ))}
              </>
            )}
          </div>
        ) : (
          // Tree view
          MOCK_FILE_TREE.map((node) => (
            <FileTreeNode
              key={node.path}
              node={node}
              onFileSelect={handleFileSelect}
              selectedPath={selectedPath}
            />
          ))
        )}
      </div>

      <div className="mt-3 p-2.5 rounded-lg border border-hermes-border bg-hermes-bg/50">
        <div className="flex items-center gap-2">
          <Eye className="w-3.5 h-3.5 text-hermes-teal" />
          <p className="text-[10px] text-muted-foreground">
            Click a file to preview • Use <span className="text-hermes-teal font-mono">@file</span> in chat to reference
          </p>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  FolderOpen,
  File,
  FileCode,
  FileText,
  ChevronRight,
  ChevronDown,
  Folder,
  FolderTree,
} from 'lucide-react'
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
            ],
          },
          { name: 'ui', path: '/src/components/ui', type: 'directory', children: [
            { name: 'button.tsx', path: '/src/components/ui/button.tsx', type: 'file', size: 2400, modified: '1d ago' },
            { name: 'card.tsx', path: '/src/components/ui/card.tsx', type: 'file', size: 1800, modified: '1d ago' },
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
    ],
  },
  { name: 'package.json', path: '/package.json', type: 'file', size: 1200, modified: '1d ago' },
  { name: 'tsconfig.json', path: '/tsconfig.json', type: 'file', size: 600, modified: '3d ago' },
  { name: 'README.md', path: '/README.md', type: 'file', size: 3200, modified: '2d ago' },
  { name: 'next.config.ts', path: '/next.config.ts', type: 'file', size: 300, modified: '5d ago' },
]

function getFileIcon(name: string) {
  const ext = name.split('.').pop()?.toLowerCase()
  if (['tsx', 'ts', 'jsx', 'js'].includes(ext || '')) return <FileCode className="w-4 h-4 text-hermes-teal" />
  if (['css', 'scss', 'less'].includes(ext || '')) return <FileCode className="w-4 h-4 text-purple-400" />
  if (['md', 'txt', 'log'].includes(ext || '')) return <FileText className="w-4 h-4 text-muted-foreground" />
  if (['png', 'jpg', 'svg', 'gif'].includes(ext || '')) return <FileText className="w-4 h-4 text-green-400" />
  if (['json', 'yaml', 'yml', 'toml'].includes(ext || '')) return <FileCode className="w-4 h-4 text-hermes-amber" />
  return <File className="w-4 h-4 text-muted-foreground" />
}

function FileTreeNode({ node, depth = 0 }: { node: FileNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2)
  const [selectedFile, setSelectedFile] = useState<string | null>(null)

  const isDirectory = node.type === 'directory'

  return (
    <div>
      <button
        onClick={() => {
          if (isDirectory) setExpanded(!expanded)
          else setSelectedFile(node.path)
        }}
        className="w-full flex items-center gap-1.5 py-1 px-2 rounded hover:bg-hermes-surface/50 transition-colors text-left"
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
        <span className="text-sm text-hermes-cornsilk truncate">{node.name}</span>
        {!isDirectory && node.size && (
          <span className="text-[10px] text-muted-foreground ml-auto flex-shrink-0">
            {(node.size / 1024).toFixed(1)}KB
          </span>
        )}
      </button>
      {isDirectory && expanded && node.children && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          {node.children.map((child) => (
            <FileTreeNode key={child.path} node={child} depth={depth + 1} />
          ))}
        </motion.div>
      )}
    </div>
  )
}

export function FilesPanel() {
  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-hermes-gold">File Browser</h2>
        <FolderTree className="w-5 h-5 text-muted-foreground" />
      </div>

      <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
        <FolderOpen className="w-3.5 h-3.5" />
        <span>/my-project</span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {MOCK_FILE_TREE.map((node) => (
          <FileTreeNode key={node.path} node={node} />
        ))}
      </div>

      <div className="mt-4 p-3 rounded-lg border border-hermes-border bg-hermes-bg">
        <p className="text-xs text-muted-foreground">
          Click a file to preview its contents. Use <span className="text-hermes-teal">@file</span> in chat to reference files.
        </p>
      </div>
    </div>
  )
}

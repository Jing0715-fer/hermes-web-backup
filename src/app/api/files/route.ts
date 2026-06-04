import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || '/'

  // Return mock file listing
  const mockFiles = {
    '/': [
      { name: 'src', path: '/src', type: 'directory' },
      { name: 'package.json', path: '/package.json', type: 'file', size: 1200 },
      { name: 'tsconfig.json', path: '/tsconfig.json', type: 'file', size: 600 },
      { name: 'README.md', path: '/README.md', type: 'file', size: 3200 },
    ],
    '/src': [
      { name: 'app', path: '/src/app', type: 'directory' },
      { name: 'components', path: '/src/components', type: 'directory' },
      { name: 'lib', path: '/src/lib', type: 'directory' },
    ],
    '/src/app': [
      { name: 'layout.tsx', path: '/src/app/layout.tsx', type: 'file', size: 1200 },
      { name: 'page.tsx', path: '/src/app/page.tsx', type: 'file', size: 3400 },
      { name: 'globals.css', path: '/src/app/globals.css', type: 'file', size: 2100 },
      { name: 'api', path: '/src/app/api', type: 'directory' },
    ],
  }

  const files = mockFiles[path as keyof typeof mockFiles] || []

  return NextResponse.json({ path, files })
}

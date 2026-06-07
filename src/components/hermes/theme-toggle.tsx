'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun, Monitor, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  return (
    <DropdownMenu>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className={`text-muted-foreground hover:text-hermes-gold gap-1.5 ${showLabel ? '' : 'h-8 w-8 p-0'}`}>
                <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                {showLabel && <span className="text-xs capitalize" suppressHydrationWarning>{mounted ? theme : ''}</span>}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent className="bg-hermes-surface text-hermes-cornsilk border-hermes-border">Theme</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DropdownMenuContent align="end" className="w-36 bg-hermes-surface border-hermes-border">
        <DropdownMenuItem
          onClick={() => setTheme('dark')}
          className={`text-hermes-cornsilk focus:bg-hermes-gold/10 focus:text-hermes-gold ${mounted && theme === 'dark' ? 'text-hermes-gold' : ''}`}
        >
          <Moon className="w-4 h-4 mr-2" />
          Dark
          {mounted && theme === 'dark' && <Check className="w-4 h-4 ml-auto text-hermes-gold" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('light')}
          className={`text-hermes-cornsilk focus:bg-hermes-gold/10 focus:text-hermes-gold ${mounted && theme === 'light' ? 'text-hermes-gold' : ''}`}
        >
          <Sun className="w-4 h-4 mr-2" />
          Light
          {mounted && theme === 'light' && <Check className="w-4 h-4 ml-auto text-hermes-gold" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('system')}
          className={`text-hermes-cornsilk focus:bg-hermes-gold/10 focus:text-hermes-gold ${mounted && theme === 'system' ? 'text-hermes-gold' : ''}`}
        >
          <Monitor className="w-4 h-4 mr-2" />
          System
          {mounted && theme === 'system' && <Check className="w-4 h-4 ml-auto text-hermes-gold" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

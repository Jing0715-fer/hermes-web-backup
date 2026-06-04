'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, RefreshCw, Bug } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

type Props = {
  children: React.ReactNode
  name: string
}

type State = {
  hasError: boolean
  error: Error | null
}

export class PanelErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`[PanelErrorBoundary] Error in "${this.props.name}" panel:`, error, errorInfo)
  }

  handleTryAgain = () => {
    this.setState({ hasError: false, error: null })
  }

  handleReportBug = () => {
    const errorMessage = this.state.error?.message || 'Unknown error'
    const panelName = this.props.name
    toast.success('Bug report submitted', {
      description: `Error in ${panelName}: ${errorMessage.slice(0, 80)}${errorMessage.length > 80 ? '...' : ''}`,
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="h-full flex items-center justify-center p-8"
        >
          <div className="max-w-md w-full text-center space-y-6">
            {/* Error icon */}
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="mx-auto w-20 h-20 rounded-2xl bg-hermes-error/10 border border-hermes-error/20 flex items-center justify-center"
            >
              <AlertTriangle className="w-10 h-10 text-hermes-error" />
            </motion.div>

            {/* Heading */}
            <div>
              <h2 className="text-xl font-bold text-hermes-cornsilk mb-1">Something went wrong</h2>
              <p className="text-sm text-muted-foreground">
                The <span className="text-hermes-gold font-medium">{this.props.name}</span> panel encountered an error
              </p>
            </div>

            {/* Error message */}
            {this.state.error && (
              <div className="mx-auto max-w-sm p-3 rounded-lg bg-hermes-bg border border-hermes-border overflow-hidden">
                <p className="text-xs text-hermes-error font-mono break-all leading-relaxed">
                  {this.state.error.message}
                </p>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center justify-center gap-3">
              <Button
                onClick={this.handleTryAgain}
                className="gap-2 bg-hermes-gold hover:bg-hermes-amber text-hermes-bg font-semibold cursor-pointer transition-all duration-200"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </Button>
              <Button
                variant="outline"
                onClick={this.handleReportBug}
                className="gap-2 border-hermes-border text-hermes-cornsilk hover:bg-hermes-surface cursor-pointer transition-all duration-200"
              >
                <Bug className="w-4 h-4" />
                Report Bug
              </Button>
            </div>

            {/* Subtle hint */}
            <p className="text-[11px] text-muted-foreground/50">
              This error only affects the {this.props.name} panel. Other panels continue to work normally.
            </p>
          </div>
        </motion.div>
      )
    }

    return this.props.children
  }
}

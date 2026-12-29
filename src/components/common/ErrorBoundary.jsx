import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('Clearmark ErrorBoundary caught:', error, info)
    }
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' })
    window.location.href = '/dashboard'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center p-6">
          <div className="surface-card max-w-md w-full p-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FBEFEF] text-[#C44A4A]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-[20px] font-semibold text-[#20262E]">
              Something went wrong
            </h1>
            <p className="mt-2 text-[13.5px] text-[#788391] leading-relaxed">
              {this.state.message}
            </p>
            <div className="mt-6 flex items-center justify-center gap-2.5">
              <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
                Reload page
              </Button>
              <Button size="sm" icon={RefreshCw} onClick={this.handleReload}>
                Go to Overview
              </Button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

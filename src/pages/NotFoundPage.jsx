import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from '@/components/common/Button'

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E8EBEF] bg-white text-[#788391]">
        <Compass className="h-6 w-6" />
      </div>
      <h1 className="font-heading text-[24px] font-semibold text-[#20262E]">Page not found</h1>
      <p className="mt-1.5 max-w-sm text-[13.5px] text-[#788391]">
        The page you’re looking for doesn’t exist or may have been moved.
      </p>
      <Link to="/dashboard" className="mt-5">
        <Button icon={ArrowLeft}>Back to Overview</Button>
      </Link>
    </div>
  )
}

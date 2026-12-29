import React from 'react'
import { Navigate, useLocation, Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/common/Button'

export function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FBEFEF] text-[#C44A4A]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="font-heading text-[20px] font-semibold text-[#20262E]">
          Owner access required
        </h2>
        <p className="mt-2 text-[13.5px] text-[#788391] leading-relaxed">
          This section is restricted to workspace owners. You are currently signed in with a Staff role.
        </p>
        <Link to="/dashboard" className="inline-block mt-5">
          <Button variant="secondary" icon={ArrowLeft}>
            Back to Overview
          </Button>
        </Link>
      </div>
    )
  }

  return children
}

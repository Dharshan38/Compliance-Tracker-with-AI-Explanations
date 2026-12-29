import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Button } from '@/components/common/Button'
import { FormField, Input } from '@/components/common/FormControls'
import { validateLogin } from '@/utils/validators'
import { ROLES } from '@/utils/constants'

export function LoginPage() {
  const [form, setForm] = useState({ email: 'ananya@northstarsys.io', password: 'Password123' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const { login, switchDemoRole } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validateLogin(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const user = await login(form)
      toast({
        title: `Welcome back, ${user.name.split(' ')[0]}`,
        description: `Signed in as ${user.role === ROLES.OWNER ? 'Workspace Owner' : 'Staff Member'}.`,
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setErrors({ form: err.message || 'Unable to sign in. Please verify your credentials.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuickDemo = (role) => {
    switchDemoRole(role)
    toast({
      title: `Signed in with ${role === ROLES.OWNER ? 'Owner' : 'Staff'} demo account`,
      description: 'Explore role-based navigation and permissions.',
      type: 'info',
    })
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="surface-card p-7 sm:p-8">
      <div className="mb-6">
        <h2 className="font-heading text-[22px] font-semibold text-[#20262E] tracking-[-0.02em]">
          Sign in to Clearmark
        </h2>
        <p className="mt-1 text-[13.5px] text-[#788391]">
          Access your compliance obligations, deadlines, and AI assistant.
        </p>
      </div>

      {errors.form && (
        <div className="mb-4 rounded-lg border border-[#EBCFCF] bg-[#FBEFEF] px-3.5 py-2.5 text-[12.5px] text-[#9E3434]">
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField label="Work email" htmlFor="login-email" error={errors.email} required>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => {
              setForm((f) => ({ ...f, email: e.target.value }))
              setErrors((err) => ({ ...err, email: undefined, form: undefined }))
            }}
            placeholder="name@company.com"
            hasError={Boolean(errors.email)}
            className="h-10"
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="login-password"
          error={errors.password}
          required
          hint={
            <Link to="/forgot-password" className="text-[#426BCE] hover:underline font-medium">
              Forgot password?
            </Link>
          }
        >
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => {
                setForm((f) => ({ ...f, password: e.target.value }))
                setErrors((err) => ({ ...err, password: undefined, form: undefined }))
              }}
              placeholder="Enter your password"
              hasError={Boolean(errors.password)}
              className="h-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B96A5] hover:text-[#20262E] cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </FormField>

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          iconRight={ArrowRight}
          className="w-full mt-2"
        >
          Sign in
        </Button>
      </form>

      {/* Quick demo role preview */}
      <div className="mt-6 pt-5 border-t border-[#E8EBEF]">
        <p className="text-[11.5px] font-medium text-[#788391] mb-2.5">
          Preview workspace roles
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleQuickDemo(ROLES.OWNER)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#E8EBEF] bg-[#F8F9FB] px-3 py-2 text-[12.5px] font-medium text-[#20262E] hover:border-[#426BCE]/40 hover:bg-[#EEF2FC] hover:text-[#365BB6] transition-colors cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Owner Demo
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo(ROLES.STAFF)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#E8EBEF] bg-[#F8F9FB] px-3 py-2 text-[12.5px] font-medium text-[#20262E] hover:border-[#426BCE]/40 hover:bg-[#EEF2FC] hover:text-[#365BB6] transition-colors cursor-pointer"
          >
            <UserCheck className="h-3.5 w-3.5" />
            Staff Demo
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-[13px] text-[#788391]">
        New to Clearmark?{' '}
        <Link to="/register" className="font-medium text-[#426BCE] hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}

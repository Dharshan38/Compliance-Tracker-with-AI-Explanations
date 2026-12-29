import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Button } from '@/components/common/Button'
import { FormField, Input } from '@/components/common/FormControls'
import { validateRegister } from '@/utils/validators'
import { ROLES } from '@/utils/constants'

export function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ROLES.OWNER,
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const { register } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((err) => ({ ...err, [key]: undefined, form: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validateRegister(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await register(form)
      toast({
        title: 'Workspace created',
        description: `Welcome to Clearmark, ${form.name.split(' ')[0]}.`,
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setErrors({ form: err.message || 'Registration failed. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="surface-card p-7 sm:p-8">
      <div className="mb-6">
        <h2 className="font-heading text-[22px] font-semibold text-[#20262E] tracking-[-0.02em]">
          Create your workspace
        </h2>
        <p className="mt-1 text-[13.5px] text-[#788391]">
          Set up structured compliance tracking for your organization.
        </p>
      </div>

      {errors.form && (
        <div className="mb-4 rounded-lg border border-[#EBCFCF] bg-[#FBEFEF] px-3.5 py-2.5 text-[12.5px] text-[#9E3434]">
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Full name" htmlFor="reg-name" error={errors.name} required>
            <Input
              id="reg-name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Ananya Rao"
              hasError={Boolean(errors.name)}
              className="h-10"
            />
          </FormField>
          <FormField label="Company" htmlFor="reg-company" error={errors.company} required>
            <Input
              id="reg-company"
              value={form.company}
              onChange={(e) => update('company', e.target.value)}
              placeholder="Northstar Systems"
              hasError={Boolean(errors.company)}
              className="h-10"
            />
          </FormField>
        </div>

        <FormField label="Work email" htmlFor="reg-email" error={errors.email} required>
          <Input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="name@company.com"
            hasError={Boolean(errors.email)}
            className="h-10"
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="reg-password"
          error={errors.password}
          hint="8+ chars with a number"
          required
        >
          <div className="relative">
            <Input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              placeholder="Create a strong password"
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

        <FormField
          label="Confirm password"
          htmlFor="reg-confirm"
          error={errors.confirmPassword}
          required
        >
          <Input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            placeholder="Re-enter your password"
            hasError={Boolean(errors.confirmPassword)}
            className="h-10"
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          iconRight={ArrowRight}
          className="w-full mt-2"
        >
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-[#788391]">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-[#426BCE] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}

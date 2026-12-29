import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { FormField, Input } from '@/components/common/FormControls'
import { authService } from '@/services/authService'
import { isValidEmail } from '@/utils/validators'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Enter your registered work email.')
      return
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await authService.forgotPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(err.message || 'Unable to send reset link.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="surface-card p-7 sm:p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDF7F2] text-[#2E8B64]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="font-heading text-[20px] font-semibold text-[#20262E]">
          Check your inbox
        </h2>
        <p className="mt-2 text-[13.5px] text-[#788391] leading-relaxed">
          We sent password reset instructions to{' '}
          <span className="font-medium text-[#20262E]">{email}</span>. Follow the link to choose a new password.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link to="/login">
            <Button variant="primary" size="lg" className="w-full">
              Return to sign in
            </Button>
          </Link>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="text-[12.5px] font-medium text-[#788391] hover:text-[#20262E] cursor-pointer py-1"
          >
            Didn’t receive it? Try a different email
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="surface-card p-7 sm:p-8">
      <div className="mb-6">
        <h2 className="font-heading text-[22px] font-semibold text-[#20262E] tracking-[-0.02em]">
          Reset your password
        </h2>
        <p className="mt-1 text-[13.5px] text-[#788391]">
          Enter your work email and we’ll send you a secure reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField label="Work email" htmlFor="reset-email" error={error} required>
          <Input
            id="reset-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            placeholder="name@company.com"
            hasError={Boolean(error)}
            className="h-10"
          />
        </FormField>

        <Button type="submit" size="lg" icon={Mail} loading={submitting} className="w-full">
          Send reset link
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#788391] hover:text-[#20262E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      </div>
    </div>
  )
}

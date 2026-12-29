import React from 'react'
import { Outlet } from 'react-router-dom'
import { CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react'
import { BrandLogo } from '@/assets/BrandLogo'

export function AuthLayout() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F7F9]">
      {/* Left dark charcoal brand showcase panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#20262E] p-10 xl:p-12 text-white">
        <BrandLogo variant="dark" size={30} />

        <div className="max-w-md space-y-6">
          <h1 className="font-heading text-[30px] xl:text-[34px] font-semibold leading-[1.2] tracking-[-0.025em] text-white">
            Regulatory clarity without the spreadsheet chaos.
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[#A7B2C0]">
            Track tax filings, payroll obligations, SOC 2 controls, and privacy reviews in one calm workspace—with plain-language AI explanations backed by official citations.
          </p>

          <div className="space-y-3.5 pt-2">
            {[
              {
                icon: ShieldCheck,
                title: 'Audit-ready evidence trails',
                desc: 'Centralized approvals, versioned attachments, and timestamped activity.',
              },
              {
                icon: Sparkles,
                title: 'AI regulatory explanations',
                desc: 'Instant structured guidance connected to your Python FastAPI engine.',
              },
              {
                icon: CheckCircle2,
                title: 'Role-based accountability',
                desc: 'Clear separation between Owner oversight and Staff task execution.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2C3542] text-[#89AAF0]">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-medium text-white">{item.title}</p>
                    <p className="text-[12.5px] text-[#94A0B0] leading-snug">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <p className="text-[12px] text-[#7D8998]">
          Clearmark · Compliance Tracker with AI Explanations
        </p>
      </div>

      {/* Right clean light form canvas */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8">
            <BrandLogo variant="light" size={28} />
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}

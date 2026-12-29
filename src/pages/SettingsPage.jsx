import React, { useState } from 'react'
import { User, Building2, Bell, ShieldCheck, Save, Check, RotateCcw } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'
import { Badge } from '@/components/common/Badge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FormField, Input, Select, Textarea, ToggleSwitch } from '@/components/common/FormControls'
import { ROLE_PERMISSIONS_MATRIX, ROLES } from '@/utils/constants'

export function SettingsPage() {
  const { user, isOwner, updateProfile, switchDemoRole } = useAuth()
  const {
    companySettings,
    setCompanySettings,
    notificationPrefs,
    setNotificationPrefs,
    resetDemoData,
  } = useAppData()
  const { toast } = useToast()
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false)

  const tabs = [
    { key: 'profile', label: 'Profile & Account', icon: User },
    ...(isOwner ? [{ key: 'company', label: 'Company Information', icon: Building2 }] : []),
    { key: 'notifications', label: 'Notifications', icon: Bell },
    ...(isOwner ? [{ key: 'permissions', label: 'Team Permissions', icon: ShieldCheck }] : []),
  ]

  const [activeTab, setActiveTab] = useState('profile')
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    title: user?.title || '',
    department: user?.department || '',
  })
  const [companyForm, setCompanyForm] = useState(companySettings)
  const [notifForm, setNotifForm] = useState(notificationPrefs)

  const handleSaveProfile = (e) => {
    e.preventDefault()
    updateProfile(profileForm)
    toast({ title: 'Profile updated', description: 'Your account details have been saved.' })
  }

  const handleSaveCompany = (e) => {
    e.preventDefault()
    setCompanySettings(companyForm)
    toast({ title: 'Company details saved', description: 'Updated across workspace filings.' })
  }

  const handleSaveNotifs = () => {
    setNotificationPrefs(notifForm)
    toast({ title: 'Notification preferences saved' })
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Settings"
        subtitle="Manage your personal account, organization profile, alert channels, and role access."
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Tabs rail */}
        <nav className="md:col-span-3 flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#20262E] border border-[#E8EBEF] shadow-[0_1px_2px_rgba(32,38,46,0.04)]'
                    : 'text-[#788391] border border-transparent hover:bg-[#ECEFF3] hover:text-[#20262E]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#426BCE]' : 'text-[#8B96A5]'}`} />
                {tab.label}
              </button>
            )
          })}
        </nav>

        {/* Tab content */}
        <div className="md:col-span-9 space-y-5">
          {activeTab === 'profile' && (
            <>
              <Card>
                <CardHeader
                  title="Profile information"
                  subtitle="Displayed on task assignments, comments, and completion audit logs"
                />
                <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                  <div className="flex items-center gap-4 pb-4 border-b border-[#F1F3F6]">
                    <Avatar name={profileForm.name} color={user?.avatarColor || '#426BCE'} size="xl" />
                    <div>
                      <p className="font-heading text-[16px] font-semibold text-[#20262E]">
                        {profileForm.name}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge tone="primary">
                          {user?.role === ROLES.OWNER ? 'Owner' : 'Staff Member'}
                        </Badge>
                        <span className="text-[12px] text-[#788391]">{profileForm.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Full name" htmlFor="prof-name">
                      <Input
                        id="prof-name"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                      />
                    </FormField>
                    <FormField label="Work email" htmlFor="prof-email">
                      <Input
                        id="prof-email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                      />
                    </FormField>
                    <FormField label="Job title" htmlFor="prof-title">
                      <Input
                        id="prof-title"
                        value={profileForm.title}
                        onChange={(e) => setProfileForm((p) => ({ ...p, title: e.target.value }))}
                      />
                    </FormField>
                    <FormField label="Department" htmlFor="prof-dept">
                      <Input
                        id="prof-dept"
                        value={profileForm.department}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, department: e.target.value }))
                        }
                      />
                    </FormField>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" size="sm" icon={Save}>
                      Save profile
                    </Button>
                  </div>
                </form>
              </Card>

              <Card>
                <CardHeader
                  title="Role preview & demo state"
                  subtitle="Switch between Owner and Staff views or restore default workspace records"
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2.5">
                    <Button
                      variant={user?.role === ROLES.OWNER ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => {
                        switchDemoRole(ROLES.OWNER)
                        toast({ title: 'Switched to Owner role', type: 'info' })
                      }}
                    >
                      Owner view
                    </Button>
                    <Button
                      variant={user?.role === ROLES.STAFF ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => {
                        switchDemoRole(ROLES.STAFF)
                        setActiveTab('profile')
                        toast({ title: 'Switched to Staff role', type: 'info' })
                      }}
                    >
                      Staff view
                    </Button>
                  </div>
                  <Button
                    variant="dangerSubtle"
                    size="sm"
                    icon={RotateCcw}
                    onClick={() => setResetConfirmOpen(true)}
                  >
                    Reset demo data
                  </Button>
                </div>
              </Card>
            </>
          )}

          {activeTab === 'company' && isOwner && (
            <Card>
              <CardHeader
                title="Company information"
                subtitle="Legal entity identifiers used in regulatory filings and audit exports"
              />
              <form onSubmit={handleSaveCompany} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Legal entity name" htmlFor="comp-name">
                    <Input
                      id="comp-name"
                      value={companyForm.companyName}
                      onChange={(e) =>
                        setCompanyForm((c) => ({ ...c, companyName: e.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Entity type" htmlFor="comp-type">
                    <Input
                      id="comp-type"
                      value={companyForm.legalEntityType}
                      onChange={(e) =>
                        setCompanyForm((c) => ({ ...c, legalEntityType: e.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Registration / CIN" htmlFor="comp-reg">
                    <Input
                      id="comp-reg"
                      className="font-mono"
                      value={companyForm.registrationId}
                      onChange={(e) =>
                        setCompanyForm((c) => ({ ...c, registrationId: e.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Tax ID / GSTIN" htmlFor="comp-tax">
                    <Input
                      id="comp-tax"
                      className="font-mono"
                      value={companyForm.taxId}
                      onChange={(e) => setCompanyForm((c) => ({ ...c, taxId: e.target.value }))}
                    />
                  </FormField>
                  <FormField label="Primary jurisdiction" htmlFor="comp-jur">
                    <Input
                      id="comp-jur"
                      value={companyForm.primaryJurisdiction}
                      onChange={(e) =>
                        setCompanyForm((c) => ({ ...c, primaryJurisdiction: e.target.value }))
                      }
                    />
                  </FormField>
                  <FormField label="Fiscal year end" htmlFor="comp-fy">
                    <Select
                      id="comp-fy"
                      value={companyForm.fiscalYearEnd}
                      onChange={(e) =>
                        setCompanyForm((c) => ({ ...c, fiscalYearEnd: e.target.value }))
                      }
                    >
                      <option value="March 31">March 31</option>
                      <option value="December 31">December 31</option>
                      <option value="June 30">June 30</option>
                    </Select>
                  </FormField>
                </div>

                <FormField label="Compliance contact email" htmlFor="comp-email">
                  <Input
                    id="comp-email"
                    type="email"
                    value={companyForm.contactEmail}
                    onChange={(e) =>
                      setCompanyForm((c) => ({ ...c, contactEmail: e.target.value }))
                    }
                  />
                </FormField>

                <FormField label="Registered office address" htmlFor="comp-addr">
                  <Textarea
                    id="comp-addr"
                    rows={2}
                    value={companyForm.address}
                    onChange={(e) => setCompanyForm((c) => ({ ...c, address: e.target.value }))}
                  />
                </FormField>

                <div className="flex justify-end pt-2">
                  <Button type="submit" size="sm" icon={Save}>
                    Save company info
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader
                title="Notification preferences"
                subtitle="Choose how and when Clearmark alerts you about compliance obligations"
              />
              <div className="mt-5 space-y-5 divide-y divide-[#F1F3F6]">
                <ToggleSwitch
                  checked={notifForm.emailDeadlines}
                  onChange={(val) => setNotifForm((p) => ({ ...p, emailDeadlines: val }))}
                  label="Upcoming deadline reminders"
                  description="Receive email reminders before assigned obligations are due."
                />
                <div className="pt-5">
                  <ToggleSwitch
                    checked={notifForm.emailOverdue}
                    onChange={(val) => setNotifForm((p) => ({ ...p, emailOverdue: val }))}
                    label="Overdue escalation alerts"
                    description="Immediate email alert when a statutory task passes its due date."
                  />
                </div>
                <div className="pt-5">
                  <ToggleSwitch
                    checked={notifForm.emailApprovals}
                    onChange={(val) => setNotifForm((p) => ({ ...p, emailApprovals: val }))}
                    label="Approval & review requests"
                    description="Notify owners when evidence is submitted and staff when approved."
                  />
                </div>
                <div className="pt-5">
                  <ToggleSwitch
                    checked={notifForm.emailWeeklyDigest}
                    onChange={(val) => setNotifForm((p) => ({ ...p, emailWeeklyDigest: val }))}
                    label="Weekly compliance digest"
                    description="Monday morning summary of health score, completions, and upcoming filings."
                  />
                </div>
                <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-medium text-[#20262E]">Lead time reminder</p>
                    <p className="text-[12.5px] text-[#788391]">
                      Days before a deadline to trigger the first alert
                    </p>
                  </div>
                  <Select
                    aria-label="Reminder days before due date"
                    value={notifForm.reminderDaysBefore}
                    onChange={(e) =>
                      setNotifForm((p) => ({ ...p, reminderDaysBefore: Number(e.target.value) }))
                    }
                    className="w-36"
                  >
                    <option value={3}>3 days before</option>
                    <option value={5}>5 days before</option>
                    <option value={7}>7 days before</option>
                    <option value={14}>14 days before</option>
                  </Select>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button size="sm" icon={Save} onClick={handleSaveNotifs}>
                  Save preferences
                </Button>
              </div>
            </Card>
          )}

          {activeTab === 'permissions' && isOwner && (
            <Card padding="p-0">
              <div className="px-5 py-4 border-b border-[#E8EBEF]">
                <CardHeader
                  title="Team permissions"
                  subtitle="Overview of Owner and Staff capabilities enforced across Clearmark"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E8EBEF] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#788391]">
                      <th className="px-5 py-3">Permission</th>
                      <th className="px-4 py-3 text-center w-24">Owner</th>
                      <th className="px-5 py-3 text-center w-24">Staff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F6]">
                    {ROLE_PERMISSIONS_MATRIX.map((row) => (
                      <tr key={row.key}>
                        <td className="px-5 py-3 text-[#20262E]">{row.label}</td>
                        <td className="px-4 py-3 text-center">
                          {row.owner ? (
                            <Check className="h-4 w-4 text-[#2E8B64] mx-auto" />
                          ) : (
                            <span className="text-[#CBD5E1]">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-center">
                          {row.staff ? (
                            <Check className="h-4 w-4 text-[#2E8B64] mx-auto" />
                          ) : (
                            <span className="text-[#CBD5E1]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset workspace demo data"
        description="Restore all sample tasks, rules, team members, conversations, and preferences to their initial defaults?"
        confirmLabel="Reset data"
        onConfirm={() => {
          resetDemoData()
          toast({
            title: 'Demo data restored',
            description: 'Workspace records reset to default values.',
          })
        }}
      />
    </div>
  )
}

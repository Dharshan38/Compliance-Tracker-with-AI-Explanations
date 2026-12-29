import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserPlus, ShieldCheck, Check, Mail, Activity, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Badge } from '@/components/common/Badge'
import { Avatar } from '@/components/common/Avatar'
import { SearchInput } from '@/components/common/SearchInput'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { InviteMemberModal } from '@/components/forms/InviteMemberModal'
import { TaskFormModal } from '@/components/forms/TaskFormModal'
import { ROLE_PERMISSIONS_MATRIX, ROLES } from '@/utils/constants'
import { formatRelativeTime } from '@/utils/dateUtils'

export function TeamPage() {
  const {
    team,
    tasks,
    rules,
    activity,
    inviteMember,
    updateMemberRole,
    resendMemberInvite,
    removeMember,
    createTask,
  } = useAppData()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [assignTargetId, setAssignTargetId] = useState('')
  const [removingMember, setRemovingMember] = useState(null)

  const ownerCount = useMemo(() => team.filter((m) => m.role === ROLES.OWNER).length, [team])

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return team
    return team.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q)
    )
  }, [team, search])

  const getTaskStats = (memberId) => {
    const assigned = tasks.filter((t) => t.assigneeId === memberId)
    const completed = assigned.filter((t) => t.status === 'Completed').length
    const open = assigned.length - completed
    return { total: assigned.length, completed, open }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Members"
        subtitle="Manage employees, assign roles, monitor workload, and configure workspace permissions."
        actions={
          <Button size="sm" icon={UserPlus} onClick={() => setInviteOpen(true)}>
            Invite member
          </Button>
        }
      />

      {/* Quick KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="p-4">
          <p className="text-[12px] font-medium text-[#788391]">Total members</p>
          <p className="mt-1.5 font-heading text-[24px] font-semibold text-[#20262E] tabular-nums">
            {team.length}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[12px] font-medium text-[#788391]">Active contributors</p>
          <p className="mt-1.5 font-heading text-[24px] font-semibold text-[#20262E] tabular-nums">
            {team.filter((m) => m.status === 'Active').length}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-[12px] font-medium text-[#788391]">Pending invitations</p>
          <p className="mt-1.5 font-heading text-[24px] font-semibold text-[#20262E] tabular-nums">
            {team.filter((m) => m.status === 'Invited').length}
          </p>
        </Card>
      </div>

      {/* Employee directory table */}
      <Card padding="p-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8EBEF] px-5 py-4">
          <CardHeader title="Directory" subtitle="Role assignment and active obligation counts" />
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search team..."
            size="sm"
            className="sm:w-[240px]"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EBEF] bg-[#FAFBFD] text-[11.5px] font-semibold uppercase tracking-[0.03em] text-[#788391]">
                <th className="px-5 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Workload</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F6] text-[13px]">
              {filteredMembers.map((member) => {
                const counts = getTaskStats(member.id)
                return (
                  <tr key={member.id} className="hover:bg-[#FAFBFD] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={member.name}
                          color={member.avatarColor}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#20262E]">{member.name}</p>
                          <p className="text-[12px] text-[#788391] flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[#20262E] font-medium text-[12.5px]">{member.department}</p>
                      <p className="text-[11.5px] text-[#9AA4B2]">{member.title}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={member.role}
                        aria-label={`Change role for ${member.name}`}
                        onChange={(e) => {
                          const nextRole = e.target.value
                          if (member.role === ROLES.OWNER && nextRole !== ROLES.OWNER && ownerCount <= 1) {
                            toast({
                              title: 'Cannot demote last owner',
                              description: 'At least one workspace owner is required.',
                              type: 'error',
                            })
                            return
                          }
                          updateMemberRole(member.id, nextRole)
                          toast({
                            title: 'Role updated',
                            description: `${member.name} is now ${nextRole === ROLES.OWNER ? 'Owner' : 'Staff'}.`,
                          })
                        }}
                        className="h-8 rounded-lg border border-[#E8EBEF] bg-white px-2.5 text-[12.5px] font-medium text-[#20262E] hover:border-[#D5DCE3] cursor-pointer"
                      >
                        <option value={ROLES.OWNER}>Owner</option>
                        <option value={ROLES.STAFF}>Staff</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-[12.5px] tabular-nums">
                      <span className="font-medium text-[#20262E]">{counts.open} open</span>
                      <span className="text-[#9AA4B2]"> · {counts.completed} done</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={member.status === 'Active' ? 'success' : 'warning'} dot>
                        {member.status}
                      </Badge>
                      {member.lastActiveAt && (
                        <p className="mt-1 text-[11px] text-[#9AA4B2]">
                          Active {formatRelativeTime(member.lastActiveAt)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {member.status === 'Invited' && (
                          <button
                            type="button"
                            onClick={() => {
                              resendMemberInvite(member.id)
                              toast({
                                title: 'Invitation resent',
                                description: `Sent reminder to ${member.email}.`,
                              })
                            }}
                            className="rounded-md p-1.5 text-[#788391] hover:bg-[#EEF2FC] hover:text-[#426BCE] transition-colors cursor-pointer"
                            title="Resend invitation"
                            aria-label={`Resend invite to ${member.name}`}
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <Button
                          variant="secondary"
                          size="xs"
                          icon={Plus}
                          onClick={() => {
                            setAssignTargetId(member.id)
                            setAssignModalOpen(true)
                          }}
                        >
                          Assign task
                        </Button>
                        {!(member.role === ROLES.OWNER && ownerCount <= 1) && (
                          <button
                            type="button"
                            onClick={() => setRemovingMember(member)}
                            className="rounded-md p-1.5 text-[#788391] hover:bg-[#FBEFEF] hover:text-[#C44A4A] transition-colors cursor-pointer"
                            title="Remove member"
                            aria-label={`Remove ${member.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Permissions Matrix + Team Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-7" padding="p-0">
          <div className="px-5 py-4 border-b border-[#E8EBEF]">
            <CardHeader
              title="Role permissions matrix"
              subtitle="Access controls enforced across navigation and protected routes"
              action={<ShieldCheck className="h-4 w-4 text-[#426BCE]" />}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E8EBEF] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#788391]">
                  <th className="px-5 py-2.5">Capability</th>
                  <th className="px-4 py-2.5 text-center w-24">Owner</th>
                  <th className="px-5 py-2.5 text-center w-24">Staff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F6]">
                {ROLE_PERMISSIONS_MATRIX.map((perm) => (
                  <tr key={perm.key}>
                    <td className="px-5 py-2.5 text-[#20262E]">{perm.label}</td>
                    <td className="px-4 py-2.5 text-center">
                      {perm.owner ? (
                        <Check className="h-4 w-4 text-[#2E8B64] mx-auto" />
                      ) : (
                        <span className="text-[#CBD5E1]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-2.5 text-center">
                      {perm.staff ? (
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

        <Card className="xl:col-span-5">
          <CardHeader
            title="Employee activity"
            subtitle="Recent workspace actions"
            action={<Activity className="h-4 w-4 text-[#788391]" />}
          />
          <div className="mt-4 space-y-3.5">
            {activity.slice(0, 6).map((item) => {
              const actor = team.find((m) => m.id === item.actorId)
              return (
                <div key={item.id} className="flex items-start gap-2.5 text-[12.5px]">
                  <Avatar name={actor?.name || 'User'} color={actor?.avatarColor || '#426BCE'} size="xs" className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[#535F6D] leading-snug">
                      <span className="font-medium text-[#20262E]">{actor?.name}</span>{' '}
                      {item.action}{' '}
                      {item.taskId ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/tasks/${item.taskId}`)}
                          className="font-medium text-[#426BCE] hover:underline cursor-pointer"
                        >
                          {item.target}
                        </button>
                      ) : (
                        <span className="font-medium text-[#20262E]">{item.target}</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9AA4B2]">
                      {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <InviteMemberModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSubmit={(form) => {
          const member = inviteMember(form)
          toast({
            title: 'Invitation sent',
            description: `${member.email} invited as ${member.role === ROLES.OWNER ? 'Owner' : 'Staff'}.`,
          })
        }}
      />

      <TaskFormModal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        team={team}
        rules={rules}
        defaultAssigneeId={assignTargetId}
        onSubmit={(form) => {
          const created = createTask(form)
          toast({ title: 'Task assigned', description: `${created.id} created.` })
        }}
      />

      <ConfirmDialog
        open={Boolean(removingMember)}
        onClose={() => setRemovingMember(null)}
        title="Remove team member"
        description={`Remove ${removingMember?.name} (${removingMember?.email}) from this workspace? Their historical audit entries will be preserved.`}
        confirmLabel="Remove member"
        onConfirm={() => {
          if (removingMember) {
            removeMember(removingMember.id)
            toast({ title: 'Member removed', description: `${removingMember.name} removed.` })
          }
        }}
      />
    </div>
  )
}

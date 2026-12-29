import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  Search,
  Bell,
  ChevronRight,
  ChevronDown,
  Settings,
  LogOut,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  Clock,
  CheckCircle2,
  ClipboardCheck,
} from 'lucide-react'
import { Avatar } from '@/components/common/Avatar'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useClickOutside } from '@/hooks/useClickOutside'
import { formatRelativeTime } from '@/utils/dateUtils'
import { ROLES } from '@/utils/constants'
import { GlobalSearchModal } from './GlobalSearchModal'

const ROUTE_LABELS = {
  dashboard: 'Overview',
  tasks: 'Compliance Tasks',
  calendar: 'Calendar',
  rules: 'Rule Library',
  assistant: 'AI Assistant',
  team: 'Team Members',
  notifications: 'Notifications',
  settings: 'Settings',
}

const NOTIF_ICONS = {
  overdue: { icon: AlertCircle, color: 'text-[#C44A4A]', bg: 'bg-[#FBEFEF]' },
  approval: { icon: ClipboardCheck, color: 'text-[#C68221]', bg: 'bg-[#FBF5EA]' },
  deadline: { icon: Clock, color: 'text-[#426BCE]', bg: 'bg-[#EEF2FC]' },
  completed: { icon: CheckCircle2, color: 'text-[#2E8B64]', bg: 'bg-[#EDF7F2]' },
  assignment: { icon: UserCheck, color: 'text-[#426BCE]', bg: 'bg-[#EEF2FC]' },
}

export function Topbar({ onOpenMobileMenu }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, switchDemoRole } = useAuth()
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useAppData()

  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const notifRef = useRef(null)
  const profileRef = useRef(null)

  useClickOutside(notifRef, () => setNotifOpen(false), notifOpen)
  useClickOutside(profileRef, () => setProfileOpen(false), profileOpen)

  useEffect(() => {
    const handleShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const segments = location.pathname.split('/').filter(Boolean)
  const breadcrumbs = segments.map((seg, idx) => ({
    label: ROUTE_LABELS[seg] || seg.toUpperCase(),
    path: `/${segments.slice(0, idx + 1).join('/')}`,
    isLast: idx === segments.length - 1,
  }))

  return (
    <>
      <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between gap-4 border-b border-[#E8EBEF] bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
        {/* Left: mobile menu + breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden rounded-lg p-1.5 text-[#535F6D] hover:bg-[#F1F3F6] cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] min-w-0">
            <Link
              to="/dashboard"
              className="hidden sm:inline text-[#788391] hover:text-[#20262E] transition-colors"
            >
              Back
            </Link>
            {breadcrumbs.map((crumb) => (
              <React.Fragment key={crumb.path}>
                <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-[#C1C8D2] shrink-0" />
                {crumb.isLast ? (
                  <span className="truncate font-medium text-[#20262E]">{crumb.label}</span>
                ) : (
                  <Link
                    to={crumb.path}
                    className="truncate text-[#788391] hover:text-[#20262E] transition-colors"
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Right: global search, notifications, profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-8.5 items-center gap-2 rounded-lg border border-[#E8EBEF] bg-[#F6F7F9] px-2.5 sm:px-3 text-[13px] text-[#788391] hover:border-[#D5DCE3] hover:bg-white transition-colors cursor-pointer sm:w-[220px] md:w-[260px]"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#8B96A5]" />
            <span className="hidden sm:inline flex-1 text-left truncate">Search obligations...</span>
            <kbd className="hidden md:inline-flex items-center rounded border border-[#E2E6EC] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#8B96A5]">
              ⌘K
            </kbd>
          </button>

          {/* Notifications dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o)
                setProfileOpen(false)
              }}
              className="relative flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[#E8EBEF] bg-white text-[#535F6D] hover:bg-[#F6F7F9] hover:text-[#20262E] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" strokeWidth={1.8} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C44A4A] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-[340px] max-w-[90vw] rounded-xl border border-[#E8EBEF] bg-white shadow-[0_16px_40px_rgba(32,38,46,0.14)] animate-fade-in overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#E8EBEF] px-4 py-3">
                  <span className="font-heading text-[13.5px] font-semibold text-[#20262E]">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[12px] font-medium text-[#426BCE] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-[320px] overflow-y-auto divide-y divide-[#F1F3F6]">
                  {notifications.slice(0, 5).map((n) => {
                    const meta = NOTIF_ICONS[n.type] || NOTIF_ICONS.assignment
                    const Icon = meta.icon
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id)
                          setNotifOpen(false)
                          if (n.taskId) navigate(`/tasks/${n.taskId}`)
                          else navigate('/notifications')
                        }}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F8F9FB] cursor-pointer ${
                          !n.read ? 'bg-[#EEF2FC]/40' : ''
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.color}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-medium text-[#20262E] leading-snug">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-[#788391] line-clamp-2">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[11px] text-[#9AA4B2]">
                            {formatRelativeTime(n.createdAt)}
                          </p>
                        </div>
                        {!n.read && (
                          <span className="mt-1.5 h-2 w-2 rounded-full bg-[#426BCE] shrink-0" />
                        )}
                      </button>
                    )
                  })}
                </div>
                <Link
                  to="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="block border-t border-[#E8EBEF] bg-[#FAFBFD] py-2.5 text-center text-[12.5px] font-medium text-[#426BCE] hover:bg-[#F1F4FA] transition-colors"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          {/* Profile menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((o) => !o)
                setNotifOpen(false)
              }}
              className="flex items-center gap-2 rounded-lg border border-transparent p-1 pr-2 hover:bg-[#F6F7F9] hover:border-[#E8EBEF] transition-colors cursor-pointer"
            >
              <Avatar name={user?.name} color={user?.avatarColor || '#426BCE'} size="sm" />
              <div className="hidden md:block text-left leading-tight">
                <p className="text-[12.5px] font-medium text-[#20262E]">{user?.name}</p>
                <p className="text-[11px] text-[#788391]">
                  {user?.role === ROLES.OWNER ? 'Owner' : 'Staff'}
                </p>
              </div>
              <ChevronDown className="hidden md:block h-3.5 w-3.5 text-[#8B96A5]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-[240px] rounded-xl border border-[#E8EBEF] bg-white p-1.5 shadow-[0_16px_40px_rgba(32,38,46,0.14)] animate-fade-in">
                <div className="border-b border-[#E8EBEF] px-2.5 py-2 mb-1">
                  <p className="text-[13px] font-medium text-[#20262E] truncate">{user?.name}</p>
                  <p className="text-[11.5px] text-[#788391] truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/settings')
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-[#20262E] hover:bg-[#F6F7F9] cursor-pointer"
                >
                  <Settings className="h-4 w-4 text-[#788391]" />
                  Account & Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextRole = user?.role === ROLES.OWNER ? ROLES.STAFF : ROLES.OWNER
                    switchDemoRole(nextRole)
                    setProfileOpen(false)
                    navigate('/dashboard')
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-[#426BCE] hover:bg-[#EEF2FC] cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Preview as {user?.role === ROLES.OWNER ? 'Staff' : 'Owner'}
                </button>
                <div className="my-1 border-t border-[#E8EBEF]" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    logout()
                    navigate('/login')
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-[#9E3434] hover:bg-[#FBEFEF] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}

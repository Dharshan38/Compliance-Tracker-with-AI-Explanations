import React from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  BookOpen,
  Sparkles,
  Users,
  Bell,
  Settings,
  X,
  LogOut,
} from 'lucide-react'
import { BrandLogo } from '@/assets/BrandLogo'
import { Avatar } from '@/components/common/Avatar'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { ROLES } from '@/utils/constants'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, section: 'main' },
  { to: '/tasks', label: 'Compliance Tasks', icon: CheckSquare, section: 'main' },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, section: 'main' },
  { to: '/rules', label: 'Rule Library', icon: BookOpen, section: 'main' },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles, section: 'main', badge: 'AI' },
  {
    to: '/team',
    label: 'Team Members',
    icon: Users,
    section: 'org',
    roles: [ROLES.OWNER],
  },
  { to: '/notifications', label: 'Notifications', icon: Bell, section: 'org', showUnread: true },
  { to: '/settings', label: 'Settings', icon: Settings, section: 'org' },
]

export function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth()
  const { unreadCount } = useAppData()
  const navigate = useNavigate()
  const location = useLocation()

  const filteredItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  )
  const mainItems = filteredItems.filter((i) => i.section === 'main')
  const orgItems = filteredItems.filter((i) => i.section === 'org')

  const renderNavItem = (item) => {
    const Icon = item.icon
    const isActive =
      location.pathname === item.to ||
      (item.to !== '/dashboard' && location.pathname.startsWith(`${item.to}/`))

    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={() => onClose?.()}
        className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors duration-150 ${
          isActive
            ? 'bg-[#323C49] text-white'
            : 'text-[#B4BECB] hover:bg-[#2A323D] hover:text-white'
        }`}
      >
        {isActive && (
          <span
            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#6E93E6]"
            aria-hidden="true"
          />
        )}
        <Icon
          className={`h-[17px] w-[17px] shrink-0 ${
            isActive ? 'text-[#89AAF0]' : 'text-[#8490A0] group-hover:text-[#CBD4DF]'
          }`}
          strokeWidth={1.8}
        />
        <span className="truncate flex-1">{item.label}</span>
        {item.badge && (
          <span className="rounded bg-[#426BCE]/25 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#A9C2F7]">
            {item.badge}
          </span>
        )}
        {item.showUnread && unreadCount > 0 && (
          <span className="inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#426BCE] px-1 text-[10.5px] font-semibold text-white tabular-nums">
            {unreadCount}
          </span>
        )}
      </NavLink>
    )
  }

  const sidebarBody = (
    <aside className="flex h-full w-[248px] flex-col bg-[#20262E] text-[#C2CBD6] border-r border-[#2D3541]">
      {/* Brand header */}
      <div className="flex h-[60px] items-center justify-between px-4 border-b border-[#2D3541]">
        <NavLink to="/dashboard" onClick={() => onClose?.()} className="flex items-center">
          <BrandLogo variant="dark" size={26} />
        </NavLink>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-[#8B96A5] hover:bg-[#2A323D] hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 pt-4 pb-2 space-y-5">
        <div>
          <p className="px-3 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6F7B8B]">
            Workspace
          </p>
          <div className="space-y-0.5">{mainItems.map(renderNavItem)}</div>
        </div>

        <div>
          <p className="px-3 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6F7B8B]">
            Organization
          </p>
          <div className="space-y-0.5">{orgItems.map(renderNavItem)}</div>
        </div>
      </nav>

      {/* Bottom user profile card */}
      <div className="border-t border-[#2D3541] p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[#2A323D] transition-colors">
          <Avatar
            name={user?.name}
            color={user?.avatarColor || '#426BCE'}
            size="sm"
          />
          <button
            type="button"
            onClick={() => {
              navigate('/settings')
              onClose?.()
            }}
            className="min-w-0 flex-1 text-left cursor-pointer"
          >
            <p className="truncate text-[12.5px] font-medium text-white leading-tight">
              {user?.name}
            </p>
            <p className="truncate text-[11px] text-[#8B96A5] leading-tight mt-0.5">
              {user?.role === ROLES.OWNER ? 'Owner' : 'Staff Member'}
            </p>
          </button>
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="rounded-md p-1.5 text-[#8490A0] hover:bg-[#323C49] hover:text-white transition-colors cursor-pointer"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop rail */}
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-[248px]">
        {sidebarBody}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#20262E]/50 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full animate-fade-in">{sidebarBody}</div>
        </div>
      )}
    </>
  )
}

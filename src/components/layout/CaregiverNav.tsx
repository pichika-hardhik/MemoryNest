import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, User, Users, BookImage, BarChart2,
  Calendar, FileText, Settings, Menu, X, LogOut,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/contexts/LanguageContext'
import { useAuth } from '@/contexts/AuthContext'
import { ViewSwitcher } from '@/components/common/ViewSwitcher'

const NAV_ITEMS = [
  { key: 'dashboard', path: '/caregiver/dashboard', icon: LayoutDashboard },
  { key: 'profile',   path: '/caregiver/profile',   icon: User },
  { key: 'family',    path: '/caregiver/family',    icon: Users },
  { key: 'library',   path: '/caregiver/library',   icon: BookImage },
  { key: 'analytics', path: '/caregiver/analytics', icon: BarChart2 },
  { key: 'routine',   path: '/caregiver/routine',   icon: Calendar },
  { key: 'notes',     path: '/caregiver/notes',     icon: FileText },
  { key: 'settings',  path: '/caregiver/settings',  icon: Settings },
]

const BOTTOM_ITEMS = NAV_ITEMS.slice(0, 4)

export function CaregiverBottomNav() {
  const { t } = useLanguage()
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 flex h-[var(--mn-bottomnav-h)] bg-[var(--mn-surface)] border-t border-[var(--mn-border)]"
      aria-label="Caregiver navigation"
    >
      {BOTTOM_ITEMS.map(({ key, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) => cn(
            'flex flex-1 flex-col items-center justify-center gap-1 text-xs transition-colors',
            isActive
              ? 'text-[var(--mn-accent)]'
              : 'text-[var(--mn-text-muted)] hover:text-[var(--mn-text)]',
          )}
        >
          <Icon size={20} />
          <span className="leading-none">{t(`nav.${key}`)}</span>
        </NavLink>
      ))}
      {/* Switch view button in bottom nav */}
      <div className="flex flex-1 flex-col items-center justify-center gap-1">
        <ViewSwitcherMobileBtn />
      </div>
    </nav>
  )
}

function ViewSwitcherMobileBtn() {
  const { t } = useLanguage()
  // We use the ViewSwitcher in collapsed form for bottom nav
  return (
    <div className="flex flex-col items-center gap-1 text-xs text-[var(--mn-text-muted)]">
      <ViewSwitcher currentView="caregiver" collapsed />
      <span className="leading-none">{t('nav.switchView')}</span>
    </div>
  )
}

export function CaregiverSidebar() {
  const { t } = useLanguage()
  const { logout, user } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col h-screen sticky top-0 z-20',
        'bg-[var(--mn-surface)] border-r border-[var(--mn-border)] transition-all duration-300',
        collapsed ? 'w-16' : 'w-[var(--mn-sidebar-w)]',
      )}
      aria-label="Caregiver sidebar navigation"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[var(--mn-border)]">
        <span className="text-2xl select-none flex-shrink-0">🪺</span>
        {!collapsed && (
          <span className="font-semibold text-[var(--mn-text)] text-base leading-tight truncate">
            {t('app.name')}
          </span>
        )}
        <button
          className="ml-auto p-1 rounded text-[var(--mn-text-muted)] hover:text-[var(--mn-text)] hover:bg-[var(--mn-surface-alt)]"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>

      {/* Caregiver info pill */}
      {!collapsed && user && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-[var(--mn-radius)] bg-[var(--mn-bg-alt)]">
          <p className="text-xs text-[var(--mn-text-muted)]">{t('nav.caregiverLabel')}</p>
          <p className="text-sm font-medium text-[var(--mn-text)] truncate">{user.fullName}</p>
        </div>
      )}

      {/* View switcher */}
      <div className={cn('px-3 mt-3', collapsed && 'px-2')}>
        <ViewSwitcher currentView="caregiver" collapsed={collapsed} />
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {NAV_ITEMS.map(({ key, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => cn(
              'flex items-center gap-3 mx-2 px-3 py-3 rounded-[var(--mn-radius)] transition-colors',
              'text-sm font-medium',
              isActive
                ? 'bg-[var(--mn-accent)] text-white'
                : 'text-[var(--mn-text-muted)] hover:bg-[var(--mn-surface-alt)] hover:text-[var(--mn-text)]',
            )}
            title={collapsed ? t(`nav.${key}`) : undefined}
          >
            <Icon size={20} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{t(`nav.${key}`)}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-[var(--mn-border)]">
        <button
          onClick={logout}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-3 rounded-[var(--mn-radius)]',
            'text-sm font-medium text-[var(--mn-text-muted)]',
            'hover:bg-[var(--mn-error-bg)] hover:text-[var(--mn-error)] transition-colors',
          )}
          title={collapsed ? t('nav.logout') : undefined}
        >
          <LogOut size={20} className="flex-shrink-0" />
          {!collapsed && <span>{t('nav.logout')}</span>}
        </button>
      </div>
    </aside>
  )
}

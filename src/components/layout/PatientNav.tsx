import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home, Gamepad2, Calendar, BookImage, TreeDeciduous,
  MessageCircle, ShieldAlert, Menu, X, ArrowLeft,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/contexts/LanguageContext'
import { usePatient } from '@/contexts/PatientContext'
import { ViewSwitcher } from '@/components/common/ViewSwitcher'

const NAV_ITEMS = [
  { key: 'home',      path: '/patient/home',      icon: Home },
  { key: 'games',     path: '/patient/games',     icon: Gamepad2 },
  { key: 'routine',   path: '/patient/routine',   icon: Calendar },
  { key: 'library',   path: '/patient/library',   icon: BookImage },
  { key: 'tree',      path: '/patient/tree',      icon: TreeDeciduous },
  { key: 'companion', path: '/patient/companion', icon: MessageCircle },
  { key: 'care',      path: '/patient/care',      icon: ShieldAlert },
]

/** Bottom navigation — shown on mobile */
export function PatientBottomNav() {
  const { t } = useLanguage()
  const { selectPatient, viewingPatient } = usePatient()
  const navigate = useNavigate()
  const visible = NAV_ITEMS.slice(0, 4)

  function handleBack() {
    selectPatient(null)
    navigate('/caregiver/dashboard')
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 flex h-[var(--mn-bottomnav-h)] bg-[var(--mn-surface)] border-t border-[var(--mn-border)]"
      aria-label="Patient navigation"
    >
      {visible.map(({ key, path, icon: Icon }) => (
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
          <Icon size={22} />
          <span className="leading-none">{t(`nav.${key}`)}</span>
        </NavLink>
      ))}

      {/* Back to caregiver view */}
      <button
        onClick={handleBack}
        className="flex flex-1 flex-col items-center justify-center gap-1 text-xs text-[var(--mn-accent)] hover:opacity-80 transition-opacity"
        aria-label={t('nav.backToCaregiverView')}
        title={viewingPatient ? viewingPatient.name : undefined}
      >
        <ArrowLeft size={20} />
        <span className="leading-none">{t('nav.caregiverView')}</span>
      </button>
    </nav>
  )
}

/** Sidebar — shown on desktop */
export function PatientSidebar() {
  const { t } = useLanguage()
  const { selectPatient, viewingPatient } = usePatient()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  function handleBack() {
    selectPatient(null)
    navigate('/caregiver/dashboard')
  }

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col h-screen sticky top-0 z-20',
        'bg-[var(--mn-surface)] border-r border-[var(--mn-border)] transition-all duration-300',
        collapsed ? 'w-16' : 'w-[var(--mn-sidebar-w)]',
      )}
      aria-label="Patient sidebar navigation"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[var(--mn-border)]">
        <span className="text-2xl select-none flex-shrink-0">🪺</span>
        {!collapsed && (
          <span className="font-semibold text-[var(--mn-text)] text-lg truncate">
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

      {/* Viewing-as indicator */}
      {!collapsed && viewingPatient && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-[var(--mn-radius)] bg-[var(--mn-bg-alt)] border border-[var(--mn-border)]">
          <p className="text-xs text-[var(--mn-text-muted)]">{t('nav.viewingAs')}</p>
          <p className="text-sm font-semibold text-[var(--mn-accent)] truncate">{viewingPatient.name}</p>
        </div>
      )}

      {/* View switcher */}
      <div className={cn('px-3 mt-3', collapsed && 'px-2')}>
        <ViewSwitcher currentView="patient" collapsed={collapsed} />
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-4 overflow-y-auto">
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

      {/* Back to caregiver view */}
      <div className="p-4 border-t border-[var(--mn-border)]">
        <button
          onClick={handleBack}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-3 rounded-[var(--mn-radius)]',
            'text-sm font-medium text-[var(--mn-accent)] border border-[var(--mn-accent)]',
            'hover:bg-[var(--mn-accent)] hover:text-white transition-colors',
          )}
          title={collapsed ? t('nav.backToCaregiverView') : undefined}
        >
          <ArrowLeft size={20} className="flex-shrink-0" />
          {!collapsed && <span>{t('nav.backToCaregiverView')}</span>}
        </button>
      </div>
    </aside>
  )
}

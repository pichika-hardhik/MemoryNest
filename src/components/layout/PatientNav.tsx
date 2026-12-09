import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  Home, Gamepad2, Calendar, BookImage, TreeDeciduous,
  MessageCircle, ShieldAlert, ArrowLeft,
} from 'lucide-react'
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

/** Top navigation bar — shown on both desktop and mobile (no sidebar in patient view) */
export function PatientTopBar() {
  const { t } = useLanguage()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-30 bg-[var(--mn-surface)] border-b border-[var(--mn-border)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-6">
        {/* Brand / Home link */}
        <Link
          to="/patient/home"
          className="flex items-center gap-2.5 min-h-[48px] px-2 rounded-[var(--mn-radius)] hover:bg-[var(--mn-surface-alt)] transition-colors flex-shrink-0"
        >
          <span className="text-2xl select-none">🪺</span>
          <span className="font-bold text-lg text-[var(--mn-text)]">{t('app.name')}</span>
        </Link>

        {/* Patient switcher + Caregiver view controls */}
        <div className="flex items-center gap-2.5">
          <div className="min-w-[150px] sm:min-w-[180px]">
            <ViewSwitcher currentView="patient" />
          </div>
          <button
            type="button"
            onClick={() => navigate('/caregiver/dashboard')}
            className={cn(
              'hidden sm:inline-flex items-center gap-2 px-4 min-h-[48px] rounded-[var(--mn-radius)]',
              'text-sm font-semibold text-[var(--mn-accent)] border-2 border-[var(--mn-accent)]',
              'bg-[var(--mn-bg)] hover:bg-[var(--mn-accent)] hover:text-[var(--mn-text-on-accent)] transition-colors',
            )}
            aria-label={t('nav.backToCaregiverView')}
          >
            <ArrowLeft size={18} />
            <span>{t('nav.caregiverView')}</span>
          </button>
        </div>
      </div>

      {/* Desktop horizontal navigation (replaces sidebar) */}
      <nav
        className="hidden md:flex mx-auto max-w-5xl items-center gap-2 px-6 pb-3 overflow-x-auto"
        aria-label="Patient navigation"
      >
        {NAV_ITEMS.map(({ key, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => cn(
              'inline-flex items-center gap-2 px-4 min-h-[48px] rounded-[var(--mn-radius-full)]',
              'text-base font-semibold transition-colors whitespace-nowrap',
              isActive
                ? 'bg-[var(--mn-accent)] text-[var(--mn-text-on-accent)] shadow-[var(--mn-shadow-sm)]'
                : 'bg-[var(--mn-bg)] text-[var(--mn-text)] border border-[var(--mn-border)] hover:border-[var(--mn-accent)] hover:bg-[var(--mn-surface-alt)]',
            )}
          >
            <Icon size={20} className="flex-shrink-0" />
            <span>{t(`nav.${key}`)}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

/** Bottom navigation — shown on mobile with large touch targets */
export function PatientBottomNav() {
  const { t } = useLanguage()
  const { viewingPatient } = usePatient()
  const navigate = useNavigate()
  const visible = NAV_ITEMS.slice(0, 4)

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 flex min-h-[76px] bg-[var(--mn-surface)] border-t border-[var(--mn-border)] px-1"
      aria-label="Patient mobile navigation"
    >
      {visible.map(({ key, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) => cn(
            'flex flex-1 flex-col items-center justify-center gap-1 min-h-[56px] py-2 px-1 rounded-[var(--mn-radius)] text-sm font-medium transition-colors',
            isActive
              ? 'text-[var(--mn-accent)] font-semibold'
              : 'text-[var(--mn-text-muted)] hover:text-[var(--mn-text)]',
          )}
        >
          <Icon size={24} />
          <span className="leading-tight truncate max-w-full">{t(`nav.${key}`)}</span>
        </NavLink>
      ))}

      {/* Back to caregiver view */}
      <button
        type="button"
        onClick={() => navigate('/caregiver/dashboard')}
        className="flex flex-1 flex-col items-center justify-center gap-1 min-h-[56px] py-2 px-1 text-sm font-semibold text-[var(--mn-accent)] hover:opacity-80 transition-opacity"
        aria-label={t('nav.backToCaregiverView')}
        title={viewingPatient ? viewingPatient.name : undefined}
      >
        <ArrowLeft size={24} />
        <span className="leading-tight truncate max-w-full">{t('nav.caregiverView')}</span>
      </button>
    </nav>
  )
}

import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LayoutDashboard, ArrowLeft, User } from 'lucide-react'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/lib/utils'

interface ViewSwitcherProps {
  /** 'caregiver' = currently in caregiver view, 'patient' = currently viewing a patient */
  currentView: 'caregiver' | 'patient'
  collapsed?: boolean
}

/**
 * Dropdown that lets a caregiver:
 *  - Switch from caregiver view → a patient's experience
 *  - Switch back from patient experience → caregiver dashboard
 *  - Switch between patients
 */
export function ViewSwitcher({ currentView, collapsed = false }: ViewSwitcherProps) {
  const { linkedPatients, viewingPatient, selectPatient } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  function goToCaregiver() {
    selectPatient(null)
    navigate('/caregiver/dashboard')
    setOpen(false)
  }

  function goToPatient(patientId: string) {
    selectPatient(patientId)
    navigate('/patient/home')
    setOpen(false)
  }

  const label = currentView === 'patient' && viewingPatient
    ? viewingPatient.name
    : t('nav.caregiverView')

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-2 w-full rounded-[var(--mn-radius)]',
          'bg-[var(--mn-bg-alt)] border border-[var(--mn-border)]',
          'text-sm font-medium text-[var(--mn-text)] transition-colors',
          'hover:border-[var(--mn-accent)] hover:bg-[var(--mn-surface-alt)]',
          'focus-visible:outline-2 focus-visible:outline-[var(--mn-accent)] focus-visible:outline-offset-1',
          collapsed ? 'px-2 py-2 justify-center' : 'px-3 py-2.5',
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={collapsed ? t('nav.switchView') : undefined}
        title={collapsed ? label : undefined}
      >
        {currentView === 'patient' ? (
          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[var(--mn-accent)] text-white flex items-center justify-center text-[10px] font-bold">
            {viewingPatient?.name[0] ?? '?'}
          </span>
        ) : (
          <LayoutDashboard size={16} className="flex-shrink-0 text-[var(--mn-accent)]" />
        )}
        {!collapsed && (
          <>
            <span className="flex-1 text-left truncate">{label}</span>
            <ChevronDown
              size={14}
              className={cn('flex-shrink-0 text-[var(--mn-text-muted)] transition-transform', open && 'rotate-180')}
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t('nav.switchView')}
          className={cn(
            'absolute z-50 mt-1 min-w-[200px] rounded-[var(--mn-radius-lg)]',
            'bg-[var(--mn-surface)] border border-[var(--mn-border)] shadow-[var(--mn-shadow-lg)]',
            'py-1 overflow-hidden',
            collapsed ? 'left-full ml-2 top-0' : 'left-0 right-0',
          )}
        >
          {/* Caregiver dashboard option */}
          <button
            role="option"
            aria-selected={currentView === 'caregiver'}
            onClick={goToCaregiver}
            className={cn(
              'flex items-center gap-3 w-full px-4 py-3 text-sm text-left transition-colors',
              'hover:bg-[var(--mn-surface-alt)]',
              currentView === 'caregiver'
                ? 'text-[var(--mn-accent)] font-semibold'
                : 'text-[var(--mn-text)]',
            )}
          >
            <LayoutDashboard size={16} className="flex-shrink-0" />
            <span>{t('nav.caregiverView')}</span>
            {currentView === 'caregiver' && (
              <span className="ml-auto w-2 h-2 rounded-full bg-[var(--mn-accent)]" />
            )}
          </button>

          {linkedPatients.length > 0 && (
            <>
              <div className="mx-3 my-1 border-t border-[var(--mn-border)]" />
              <p className="px-4 py-1 text-xs font-medium text-[var(--mn-text-muted)] uppercase tracking-wide">
                {t('nav.patients')}
              </p>
              {linkedPatients.map((p) => {
                const isActive = currentView === 'patient' && viewingPatient?.id === p.id
                return (
                  <button
                    key={p.id}
                    role="option"
                    aria-selected={isActive}
                    onClick={() => goToPatient(p.id)}
                    className={cn(
                      'flex items-center gap-3 w-full px-4 py-3 text-sm text-left transition-colors',
                      'hover:bg-[var(--mn-surface-alt)]',
                      isActive
                        ? 'text-[var(--mn-accent)] font-semibold'
                        : 'text-[var(--mn-text)]',
                    )}
                  >
                    <span className="w-6 h-6 rounded-full bg-[var(--mn-accent)] text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0">
                      {p.name[0]}
                    </span>
                    <span className="truncate">{p.name}</span>
                    {isActive && (
                      <span className="ml-auto w-2 h-2 rounded-full bg-[var(--mn-accent)]" />
                    )}
                  </button>
                )
              })}
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** Compact "back to caregiver view" banner shown at the top of patient pages on mobile */
export function PatientViewBanner() {
  const { viewingPatient, selectPatient } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()

  if (!viewingPatient) return null

  function handleBack() {
    selectPatient(null)
    navigate('/caregiver/dashboard')
  }

  return (
    <div className="sticky top-0 z-40 md:hidden flex items-center gap-3 px-4 py-2.5 bg-[var(--mn-accent)] text-white text-sm">
      <button
        onClick={handleBack}
        className="flex items-center gap-1.5 font-medium hover:opacity-80 transition-opacity"
        aria-label={t('nav.backToCaregiverView')}
      >
        <ArrowLeft size={15} />
        <span>{t('nav.backToCaregiverView')}</span>
      </button>
      <div className="ml-auto flex items-center gap-1.5 opacity-90">
        <User size={13} />
        <span>{viewingPatient.name}</span>
      </div>
    </div>
  )
}

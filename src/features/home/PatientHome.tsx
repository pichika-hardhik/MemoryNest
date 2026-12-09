// @ts-nocheck
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer } from '@/components/layout/AppLayout'
import { Card } from '@/components/common/Card'
import { Loading } from '@/components/common/Loading'
import { MOOD_EMOJI, MOOD_COLOR, formatDate } from '@/lib/utils'
import type { MoodType, Routine } from '@/types'

const MOODS: MoodType[] = ['happy', 'calm', 'sad', 'confused', 'anxious']

const QUICK_LINKS = [
  { key: 'games',     path: '/patient/games',     emoji: '🎮' },
  { key: 'routine',   path: '/patient/routine',   emoji: '📅' },
  { key: 'library',   path: '/patient/library',   emoji: '📸' },
  { key: 'tree',      path: '/patient/tree',      emoji: '🌳' },
  { key: 'companion', path: '/patient/companion', emoji: '💬' },
  { key: 'care',      path: '/patient/care',      emoji: '🛡️' },
]

export default function PatientHome() {
  const { patientId, viewingPatient } = usePatient()
  const { t, language } = useLanguage()

  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null)
  const [moodSaved, setMoodSaved] = useState(false)
  const [savingMood, setSavingMood] = useState(false)
  const [routines, setRoutines] = useState<Routine[]>([])
  const [loadingRoutines, setLoadingRoutines] = useState(true)

  // Use patient's name for the greeting — caregiver is viewing as this patient
  const firstName = viewingPatient?.name.split(' ')[0] ?? ''
  const dateStr = formatDate(new Date(), language)

  useEffect(() => {
    if (!patientId) {
      setLoadingRoutines(false)
      return
    }
    setLoadingRoutines(true)
    supabase
      .from('routines')
      .select('*')
      .eq('patient_id', patientId)
      .order('time')
      .then(({ data }) => {
        if (data) setRoutines(data.map((r) => ({
          id: r.id, patientId: r.patient_id,
          title: r.title, time: r.time, createdAt: r.created_at,
        })))
        setLoadingRoutines(false)
      })
  }, [patientId])

  async function saveMood(mood: MoodType) {
    if (!patientId || savingMood) return
    setSelectedMood(mood)
    setSavingMood(true)
    await supabase.from('moods').insert({ patient_id: patientId, mood })
    setMoodSaved(true)
    setSavingMood(false)
  }

  return (
    <PageContainer className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl md:text-5xl font-bold text-[var(--mn-text)]">
          {t('home.greeting', { name: firstName })}
        </h1>
        <p className="mt-2 text-lg md:text-xl text-[var(--mn-text-muted)]">
          {t('home.today', { date: dateStr })}
        </p>
      </div>

      {/* Mood Selector */}
      <Card className="mb-6 p-6" elevated>
        <h2 className="text-xl md:text-2xl font-semibold text-[var(--mn-text)] mb-5">
          {t('home.moodPrompt')}
        </h2>
        {moodSaved ? (
          <p className="text-center text-xl font-medium py-5">{t('home.moodSaved')}</p>
        ) : (
          <div className="flex flex-wrap gap-3.5 justify-center">
            {MOODS.map((mood) => (
              <button
                key={mood}
                onClick={() => saveMood(mood)}
                disabled={savingMood}
                className={[
                  'flex flex-col items-center justify-center gap-2 px-5 py-4 rounded-[var(--mn-radius-lg)]',
                  'border-2 transition-all min-w-[96px] min-h-[96px] hover:scale-105 active:scale-95',
                  selectedMood === mood
                    ? 'scale-105 border-transparent'
                    : 'border-[var(--mn-border)] bg-[var(--mn-bg)] hover:border-[var(--mn-accent)]',
                ].join(' ')}
                style={selectedMood === mood ? {
                  backgroundColor: MOOD_COLOR[mood] + '30',
                  borderColor: MOOD_COLOR[mood],
                } : {}}
              >
                <span className="text-4xl">{MOOD_EMOJI[mood]}</span>
                <span className="text-base font-semibold text-[var(--mn-text)]">
                  {t(`moods.${mood}`)}
                </span>
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Today's Routine */}
      <Card className="mb-6 p-6">
        <h2 className="text-xl md:text-2xl font-semibold text-[var(--mn-text)] mb-4">
          {t('home.upcomingActivities')}
        </h2>
        {loadingRoutines ? (
          <Loading size="sm" className="py-4" />
        ) : routines.length === 0 ? (
          <p className="text-[var(--mn-text-muted)] text-base">{t('home.noActivities')}</p>
        ) : (
          <ul className="space-y-3">
            {routines.slice(0, 5).map((r) => (
              <li key={r.id}
                className="flex items-center gap-4 py-3.5 px-4 rounded-[var(--mn-radius)] bg-[var(--mn-bg)] border border-[var(--mn-border-cream)]">
                <span className="text-[var(--mn-accent)] font-mono text-base font-semibold w-16 flex-shrink-0">
                  {r.time.slice(0, 5)}
                </span>
                <span className="text-lg font-medium text-[var(--mn-text)]">{r.title}</span>
              </li>
            ))}
          </ul>
        )}
        <Link to="/patient/routine"
          className="mt-4 inline-flex items-center min-h-[48px] px-4 py-2 rounded-[var(--mn-radius)] bg-[var(--mn-bg)] border border-[var(--mn-border)] text-base text-[var(--mn-accent)] font-semibold hover:border-[var(--mn-accent)] transition-colors">
          View full routine →
        </Link>
      </Card>

      {/* Quick Links */}
      <h2 className="text-xl md:text-2xl font-semibold text-[var(--mn-text)] mb-4">
        {t('home.quickLinks')}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {QUICK_LINKS.map(({ key, path, emoji }) => (
          <Link key={path} to={path}
            className={[
              'flex flex-col items-center justify-center gap-3 p-5 min-h-[120px] rounded-[var(--mn-radius-lg)]',
              'bg-[var(--mn-surface)] border border-[var(--mn-border)]',
              'hover:border-[var(--mn-accent)] hover:bg-[var(--mn-surface-alt)]',
              'transition-all active:scale-95 text-center',
            ].join(' ')}>
            <span className="text-4xl">{emoji}</span>
            <span className="text-base font-semibold text-[var(--mn-text)] leading-tight">
              {t(`nav.${key}`)}
            </span>
          </Link>
        ))}
      </div>
    </PageContainer>
  )
}

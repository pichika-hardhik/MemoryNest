// @ts-nocheck
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Eye } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Loading } from '@/components/common/Loading'
import { MOOD_EMOJI, accuracy, today } from '@/lib/utils'
import type { MoodType } from '@/types'

interface DashStats {
  latestMood: MoodType | null
  activitiesCompleted: number
  gameAccuracy: number
  routineTotal: number
  routineDone: number
}

export default function Dashboard() {
  const { patient, patientId, linkedPatients, linkedPatientsLoading, selectPatient } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashStats>({
    latestMood: null, activitiesCompleted: 0, gameAccuracy: 0, routineTotal: 0, routineDone: 0,
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!patientId) return
    setLoading(true)
    Promise.all([
      supabase.from('moods').select('mood').eq('patient_id', patientId).order('created_at', { ascending: false }).limit(1),
      supabase.from('routine_completions').select('id', { count: 'exact' }).eq('patient_id', patientId),
      supabase.from('game_sessions').select('correct_answers, incorrect_answers').eq('patient_id', patientId),
      supabase.from('routines').select('id', { count: 'exact' }).eq('patient_id', patientId),
      supabase.from('routine_completions').select('id', { count: 'exact' }).eq('patient_id', patientId).eq('completion_date', today()),
    ]).then(([{ data: moods }, { count: actvTotal }, { data: games }, { count: rtTotal }, { count: rtDone }]) => {
      const totalAns = games?.reduce((s, g) => s + g.correct_answers + g.incorrect_answers, 0) ?? 0
      const totalCorrect = games?.reduce((s, g) => s + g.correct_answers, 0) ?? 0
      setStats({
        latestMood: (moods?.[0]?.mood as MoodType) ?? null,
        activitiesCompleted: actvTotal ?? 0,
        gameAccuracy: accuracy(totalCorrect, totalAns),
        routineTotal: rtTotal ?? 0,
        routineDone: rtDone ?? 0,
      })
      setLoading(false)
    })
  }, [patientId])

  // ── No patients yet — prompt to create one ───────────────────────────────
  if (!linkedPatientsLoading && linkedPatients.length === 0) {
    return (
      <PageContainer>
        <PageHeader title={t('dashboard.title')} />
        <Card elevated className="text-center py-10">
          <div className="text-5xl mb-4">🪺</div>
          <h2 className="text-xl font-semibold text-[var(--mn-text)] mb-2">
            {t('dashboard.noPatients')}
          </h2>
          <p className="text-[var(--mn-text-muted)] text-sm mb-6 max-w-xs mx-auto">
            {t('dashboard.noPatientsHint')}
          </p>
          <Button leftIcon={<Plus size={16} />} onClick={() => navigate('/caregiver/profile')}>
            {t('dashboard.addPatient')}
          </Button>
        </Card>
      </PageContainer>
    )
  }

  const tiles = [
    { label: t('dashboard.latestMood'), value: stats.latestMood ? `${MOOD_EMOJI[stats.latestMood]} ${t(`moods.${stats.latestMood}`)}` : '—' },
    { label: t('dashboard.activitiesCompleted'), value: String(stats.activitiesCompleted) },
    { label: t('dashboard.gameAccuracy'), value: `${stats.gameAccuracy}%` },
    { label: t('dashboard.routineProgress'), value: `${stats.routineDone} / ${stats.routineTotal}` },
  ]

  return (
    <PageContainer>
      <PageHeader title={t('dashboard.title')} />

      {/* Patient list / switcher */}
      {linkedPatients.length > 0 && (
        <div className="mb-6">
          <p className="text-sm font-medium text-[var(--mn-text-muted)] mb-3">{t('dashboard.yourPatients')}</p>
          <div className="flex flex-wrap gap-3">
            {linkedPatients.map((p) => {
              const isActive = p.id === patientId
              return (
                <button
                  key={p.id}
                  onClick={() => selectPatient(p.id)}
                  className={[
                    'flex items-center gap-3 px-4 py-3 rounded-[var(--mn-radius-lg)] border-2 transition-all text-sm font-medium',
                    isActive
                      ? 'border-[var(--mn-accent)] bg-[var(--mn-accent)] text-white'
                      : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-text)] hover:border-[var(--mn-accent)]',
                  ].join(' ')}
                >
                  <span className={[
                    'w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0',
                    isActive ? 'bg-white text-[var(--mn-accent)]' : 'bg-[var(--mn-accent)] text-white',
                  ].join(' ')}>
                    {p.name[0]}
                  </span>
                  <span>{p.name}</span>
                </button>
              )
            })}
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() => navigate('/caregiver/profile')}
            >
              {t('dashboard.addPatient')}
            </Button>
          </div>
        </div>
      )}

      {/* Stats for selected patient */}
      {patient && !loading && (
        <>
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--mn-accent)] flex items-center justify-center text-white text-2xl flex-shrink-0">
                {patient.name[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--mn-text)]">{patient.name}</h2>
                <p className="text-[var(--mn-text-muted)] text-sm">{t('dashboard.patientAge', { age: patient.age })}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Eye size={14} />}
              onClick={() => navigate('/patient/home')}
            >
              {t('dashboard.openPatientView')}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {tiles.map(({ label, value }) => (
              <Card key={label} elevated className="text-center">
                <p className="text-2xl font-bold text-[var(--mn-accent)]">{value}</p>
                <p className="text-xs text-[var(--mn-text-muted)] mt-1">{label}</p>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* No patient selected yet */}
      {!patient && !loading && linkedPatients.length > 0 && (
        <Card className="text-center py-8">
          <p className="text-[var(--mn-text-muted)]">{t('dashboard.selectPatientPrompt')}</p>
        </Card>
      )}

      {loading && <Loading size="lg" className="py-12" />}
    </PageContainer>
  )
}

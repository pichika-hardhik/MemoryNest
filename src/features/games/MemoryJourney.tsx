// @ts-nocheck
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { Loading } from '@/components/common/Loading'
import type { Memory } from '@/types'

const STAGES = ['childhood','school','family','work','hobbies'] as const
type Stage = typeof STAGES[number]

const STAGE_CATEGORIES: Record<Stage, string[]> = {
  childhood: ['childhood'],
  school:    ['school'],
  family:    ['family'],
  work:      ['work'],
  hobbies:   ['hobbies'],
}

export default function MemoryJourney() {
  const { patientId } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [memories, setMemories] = useState<Memory[]>([])
  const [loading, setLoading] = useState(true)
  const [stage, setStage] = useState<Stage>('childhood')
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [responses, setResponses] = useState<string[]>([])
  const [answered, setAnswered] = useState<string | null>(null)

  useEffect(() => {
    if (!patientId) return
    supabase.from('memories').select('*').eq('patient_id', patientId)
      .then(({ data }) => {
        if (data) setMemories(data.map((m) => ({
          id: m.id, patientId: m.patient_id, title: m.title,
          category: m.category as Memory['category'], people: m.people ?? [],
          year: m.year ?? undefined, description: m.description ?? undefined,
          photoPath: m.photo_path ?? undefined, createdAt: m.created_at,
        })))
        setLoading(false)
      })
  }, [patientId])

  const stageMemories = memories.filter((m) => STAGE_CATEGORIES[stage].includes(m.category))

  function startJourney() {
    setIdx(0); setResponses([]); setAnswered(null); setPlaying(true)
  }

  function respond(r: string) {
    if (answered) return
    setAnswered(r)
    setResponses((p) => [...p, r])
    setTimeout(() => {
      const next = idx + 1
      if (next >= stageMemories.length) finishStage()
      else { setIdx(next); setAnswered(null) }
    }, 800)
  }

  async function finishStage() {
    if (!patientId) return
    await supabase.from('game_sessions').insert({
      patient_id: patientId, game_type: 'memory_journey', difficulty: 1,
      correct_answers: responses.filter((r) => r === 'remember').length,
      incorrect_answers: 0,
    })
    setPlaying(false)
  }

  if (loading) return <Loading size="lg" fullScreen />

  const current = stageMemories[idx]

  return (
    <PageContainer>
      <PageHeader title={t('games.memoryJourney.title')} subtitle={t('games.memoryJourney.description')} />

      {!playing ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {STAGES.map((s) => (
              <button key={s} onClick={() => setStage(s)}
                className={[
                  'py-3 px-4 rounded-[var(--mn-radius-lg)] border-2 text-sm font-medium transition-all',
                  stage === s
                    ? 'border-[var(--mn-accent)] bg-[var(--mn-accent)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-text)] hover:border-[var(--mn-accent)]',
                ].join(' ')}>
                {t(`games.memoryJourney.stages.${s}`)}
              </button>
            ))}
          </div>
          {stageMemories.length === 0 ? (
            <EmptyState icon="🗺️" title="No memories in this stage yet"
              description="Your caregiver can add memories in the Memory Library" />
          ) : (
            <Card elevated className="text-center py-8 space-y-4">
              <p className="text-[var(--mn-text-muted)]">{stageMemories.length} memories in this stage</p>
              <Button size="lg" onClick={startJourney}>{t('games.play')}</Button>
            </Card>
          )}
        </div>
      ) : current ? (
        <div className="space-y-5">
          <div className="text-sm text-[var(--mn-text-muted)] text-center">{idx + 1} / {stageMemories.length}</div>
          <Card elevated className="space-y-4">
            {current.photoUrl ? (
              <img src={current.photoUrl} alt={current.title}
                className="w-full h-48 object-cover rounded-[var(--mn-radius-lg)]" />
            ) : (
              <div className="w-full h-32 rounded-[var(--mn-radius-lg)] bg-[var(--mn-bg-alt)] flex items-center justify-center text-5xl">
                📸
              </div>
            )}
            <h3 className="text-lg font-semibold text-[var(--mn-text)]">{current.title}</h3>
            {current.year && <p className="text-sm text-[var(--mn-text-muted)]">{current.year}</p>}
            {current.description && <p className="text-sm text-[var(--mn-text)]">{current.description}</p>}
          </Card>
          <div className="grid grid-cols-3 gap-3">
            {(['remember','tellMore','unsure'] as const).map((r) => (
              <button key={r} onClick={() => respond(r)} disabled={answered !== null}
                className={[
                  'py-3 rounded-[var(--mn-radius-lg)] border-2 text-sm font-medium transition-all',
                  answered === r
                    ? 'border-[var(--mn-accent)] bg-[var(--mn-accent)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-text)] hover:border-[var(--mn-accent)]',
                ].join(' ')}>
                {t(`games.memoryJourney.${r}`)}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🎉</div>
          <h2 className="text-xl font-bold">{t('games.sessionComplete')}</h2>
          <Button onClick={() => navigate('/patient/games')}>{t('common.back')}</Button>
        </Card>
      )}
    </PageContainer>
  )
}

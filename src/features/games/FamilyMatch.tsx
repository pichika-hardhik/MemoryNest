// @ts-nocheck
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Loading } from '@/components/common/Loading'
import { EmptyState } from '@/components/common/EmptyState'
import type { FamilyMember } from '@/types'

type GameState = 'idle' | 'playing' | 'done'

export default function FamilyMatch() {
  const { patientId } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [members, setMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)
  const [state, setState] = useState<GameState>('idle')
  const [current, setCurrent] = useState<FamilyMember | null>(null)
  const [choices, setChoices] = useState<FamilyMember[]>([])
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [score, setScore] = useState({ correct: 0, incorrect: 0 })
  const [questionIdx, setQuestionIdx] = useState(0)
  const TOTAL = 5

  useEffect(() => {
    if (!patientId) return
    supabase.from('family_members').select('*').eq('patient_id', patientId)
      .then(async ({ data }) => {
        if (!data) return setLoading(false)
        // Fetch signed photo URLs
        const enriched: FamilyMember[] = await Promise.all(
          data.map(async (m) => {
            let photoUrl: string | undefined
            if (m.photo_path) {
              const { data: urlData } = await supabase.storage
                .from('patient-photos').createSignedUrl(m.photo_path, 3600)
              photoUrl = urlData?.signedUrl
            }
            return { id: m.id, patientId: m.patient_id, name: m.name,
              relationship: m.relationship, photoPath: m.photo_path ?? undefined, photoUrl }
          })
        )
        setMembers(enriched)
        setLoading(false)
      })
  }, [patientId])

  function startGame() {
    setState('playing')
    setScore({ correct: 0, incorrect: 0 })
    setQuestionIdx(0)
    nextQuestion(members, 0)
  }

  function nextQuestion(pool: FamilyMember[], idx: number) {
    if (idx >= TOTAL) { setState('done'); return }
    const target = pool[Math.floor(Math.random() * pool.length)]
    const others = pool.filter((m) => m.id !== target.id)
    const distractors = others.sort(() => Math.random() - 0.5).slice(0, 3)
    const allChoices = [...distractors, target].sort(() => Math.random() - 0.5)
    setCurrent(target)
    setChoices(allChoices)
    setAnswered(null)
  }

  function answer(member: FamilyMember) {
    if (answered !== null || !current) return
    const correct = member.id === current.id
    setAnswered(correct)
    setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), incorrect: s.incorrect + (correct ? 0 : 1) }))
    setTimeout(() => {
      const next = questionIdx + 1
      setQuestionIdx(next)
      nextQuestion(members, next)
    }, 1200)
  }

  async function finishGame() {
    if (!patientId) return
    await supabase.from('game_sessions').insert({
      patient_id: patientId, game_type: 'family_match', difficulty: 1,
      correct_answers: score.correct, incorrect_answers: score.incorrect,
    })
    navigate('/patient/games')
  }

  if (loading) return <Loading size="lg" fullScreen />

  if (members.length < 3) {
    return (
      <PageContainer>
        <PageHeader title={t('games.familyMatch.title')} />
        <EmptyState icon="👨‍👩‍👧" title={t('games.familyMatch.needMore')} />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title={t('games.familyMatch.title')} />

      {state === 'idle' && (
        <Card elevated className="text-center py-10">
          <div className="text-6xl mb-4">👨‍👩‍👧</div>
          <p className="text-[var(--mn-text-muted)] mb-6">{t('games.familyMatch.description')}</p>
          <Button size="lg" onClick={startGame}>{t('games.play')}</Button>
        </Card>
      )}

      {state === 'playing' && current && (
        <div className="space-y-6">
          <div className="text-center text-sm text-[var(--mn-text-muted)]">
            {questionIdx + 1} / {TOTAL}
          </div>
          <Card elevated className="text-center">
            <div className="w-32 h-32 mx-auto rounded-full overflow-hidden bg-[var(--mn-bg-alt)] mb-4">
              {current.photoUrl ? (
                <img src={current.photoUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl">👤</div>
              )}
            </div>
            <p className="text-lg font-medium text-[var(--mn-text)]">
              {t('games.familyMatch.question')}
            </p>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            {choices.map((m) => (
              <button key={m.id} onClick={() => answer(m)} disabled={answered !== null}
                className={[
                  'py-4 px-4 min-h-[64px] rounded-[var(--mn-radius-lg)] border-2 text-base font-semibold transition-all',
                  answered !== null && m.id === current.id
                    ? 'border-[var(--mn-success)] bg-[var(--mn-success-bg)] text-[var(--mn-success)]'
                    : answered === false && m.id !== current.id
                      ? 'border-[var(--mn-error)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] opacity-65'
                      : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-text)] hover:border-[var(--mn-accent)]',
                ].join(' ')}>
                <div>{m.name}</div>
                <div className="text-sm opacity-75">{m.relationship}</div>
              </button>
            ))}
          </div>
          {answered !== null && (
            <p className={`text-center text-lg font-semibold ${answered ? 'text-[var(--mn-success)]' : 'text-[var(--mn-error)]'}`}>
              {answered ? t('games.correct') : t('games.incorrect')}
            </p>
          )}
        </div>
      )}

      {state === 'done' && (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🎉</div>
          <h2 className="text-xl font-bold text-[var(--mn-text)]">{t('games.sessionComplete')}</h2>
          <p className="text-[var(--mn-text-muted)]">
            {score.correct} / {TOTAL} {t('games.accuracy')}
          </p>
          <Button size="lg" onClick={finishGame}>{t('common.back')}</Button>
        </Card>
      )}
    </PageContainer>
  )
}

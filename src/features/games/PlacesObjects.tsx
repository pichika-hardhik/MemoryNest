// @ts-nocheck
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'

const QUESTIONS = [
  { emoji: '🏠', answer: 'House',   options: ['House','Car','Tree','Boat'] },
  { emoji: '☎️', answer: 'Phone',   options: ['Clock','Phone','Chair','Lamp'] },
  { emoji: '🚌', answer: 'Bus',     options: ['Train','Bus','Plane','Ship'] },
  { emoji: '🌳', answer: 'Tree',    options: ['Tree','Flower','Grass','Leaf'] },
  { emoji: '📚', answer: 'Book',    options: ['Book','Pen','Paper','Bag'] },
  { emoji: '🍎', answer: 'Apple',   options: ['Orange','Apple','Mango','Grape'] },
  { emoji: '🛏️', answer: 'Bed',    options: ['Sofa','Bed','Chair','Desk'] },
  { emoji: '💡', answer: 'Light',   options: ['Fan','Light','Switch','Plug'] },
]

export default function PlacesObjects() {
  const { patientId } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [playing, setPlaying] = useState(false)
  const [idx, setIdx] = useState(0)
  const [answered, setAnswered] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [incorrect, setIncorrect] = useState(0)
  const [done, setDone] = useState(false)

  function startGame() { setPlaying(true); setIdx(0); setCorrect(0); setIncorrect(0); setDone(false); setAnswered(null) }

  function answer(opt: string) {
    if (answered !== null) return
    setAnswered(opt)
    const q = QUESTIONS[idx]
    const ok = opt === q.answer
    if (ok) setCorrect((c) => c + 1); else setIncorrect((e) => e + 1)
    setTimeout(() => {
      const next = idx + 1
      if (next >= QUESTIONS.length) setDone(true)
      else { setIdx(next); setAnswered(null) }
    }, 1000)
  }

  async function finish() {
    if (!patientId) return
    await supabase.from('game_sessions').insert({
      patient_id: patientId, game_type: 'places_objects', difficulty: 1,
      correct_answers: correct, incorrect_answers: incorrect,
    })
    navigate('/patient/games')
  }

  const q = QUESTIONS[idx]

  return (
    <PageContainer>
      <PageHeader title={t('games.placesObjects.title')} />
      {!playing ? (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🏡</div>
          <p className="text-[var(--mn-text-muted)]">{t('games.placesObjects.description')}</p>
          <Button size="lg" onClick={startGame}>{t('games.play')}</Button>
        </Card>
      ) : done ? (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🎉</div>
          <h2 className="text-xl font-bold">{t('games.sessionComplete')}</h2>
          <p className="text-[var(--mn-text-muted)]">{correct} / {QUESTIONS.length}</p>
          <Button size="lg" onClick={finish}>{t('common.back')}</Button>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="text-center text-sm text-[var(--mn-text-muted)]">{idx + 1} / {QUESTIONS.length}</div>
          <Card elevated className="text-center py-8">
            <div className="text-8xl mb-4">{q.emoji}</div>
            <p className="text-lg font-medium text-[var(--mn-text)]">{t('games.placesObjects.question')}</p>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt) => (
              <button key={opt} onClick={() => answer(opt)} disabled={answered !== null}
                className={[
                  'py-4 px-4 min-h-[60px] rounded-[var(--mn-radius-lg)] border-2 font-semibold transition-all text-base',
                  answered !== null && opt === q.answer ? 'border-[var(--mn-success)] bg-[var(--mn-success-bg)] text-[var(--mn-success)]'
                    : answered !== null && opt === answered ? 'border-[var(--mn-error)] bg-[var(--mn-error-bg)] text-[var(--mn-error)]'
                    : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-text)] hover:border-[var(--mn-accent)]',
                ].join(' ')}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </PageContainer>
  )
}

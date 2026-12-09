// @ts-nocheck
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'

const ITEMS = ['🌸','⭐','🍎','🐘','🎵','🌈','🦋','🏡','🌙','🎯']

export default function SequenceGame() {
  const { patientId } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [sequence, setSequence] = useState<string[]>([])
  const [showing, setShowing] = useState(false)
  const [showIdx, setShowIdx] = useState(-1)
  const [playerTurn, setPlayerTurn] = useState(false)
  const [playerSeq, setPlayerSeq] = useState<string[]>([])
  const [correct, setCorrect] = useState(0)
  const [incorrect, setIncorrect] = useState(0)
  const [phase, setPhase] = useState<'idle'|'show'|'input'|'result'|'done'>('idle')
  const [result, setResult] = useState<boolean|null>(null)
  const length = useRef(3)

  function startGame() {
    length.current = 3
    setCorrect(0); setIncorrect(0)
    nextRound([])
  }

  function nextRound(prev: string[]) {
    const seq = Array.from({ length: length.current }, () => ITEMS[Math.floor(Math.random() * ITEMS.length)])
    setSequence(seq)
    setPlayerSeq([])
    setShowIdx(-1)
    setPhase('show')
    setShowing(true)
    let i = 0
    const int = setInterval(() => {
      setShowIdx(i)
      i++
      if (i >= seq.length) {
        clearInterval(int)
        setTimeout(() => { setShowIdx(-1); setShowing(false); setPhase('input'); setPlayerTurn(true) }, 600)
      }
    }, 900)
  }

  function pick(item: string) {
    if (!playerTurn) return
    const next = [...playerSeq, item]
    setPlayerSeq(next)
    if (next.length === sequence.length) {
      setPlayerTurn(false)
      const ok = next.every((x, i) => x === sequence[i])
      setResult(ok)
      setPhase('result')
      if (ok) { setCorrect((c) => c + 1); length.current = Math.min(length.current + 1, 8) }
      else { setIncorrect((e) => e + 1); length.current = Math.max(length.current - 1, 2) }
      setTimeout(() => {
        if (correct + incorrect + 1 >= 5) setPhase('done')
        else nextRound([])
      }, 1200)
    }
  }

  async function finish() {
    if (!patientId) return
    await supabase.from('game_sessions').insert({
      patient_id: patientId, game_type: 'sequence', difficulty: Math.min(3, Math.max(1, Math.round(length.current / 2))),
      correct_answers: correct, incorrect_answers: incorrect,
    })
    navigate('/patient/games')
  }

  return (
    <PageContainer>
      <PageHeader title={t('games.sequence.title')} />
      {phase === 'idle' && (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🔢</div>
          <p className="text-[var(--mn-text-muted)]">{t('games.sequence.description')}</p>
          <Button size="lg" onClick={startGame}>{t('games.play')}</Button>
        </Card>
      )}
      {(phase === 'show' || phase === 'input') && (
        <div className="space-y-6">
          <p className="text-center text-[var(--mn-text-muted)] font-medium">
            {showing ? t('games.sequence.watch') : t('games.sequence.yourTurn')}
          </p>
          <div className="flex gap-3 justify-center min-h-[64px] items-center">
            {sequence.map((item, i) => (
              <div key={i} className={[
                'w-14 h-14 rounded-[var(--mn-radius-lg)] flex items-center justify-center text-2xl',
                'border-2 transition-all',
                showIdx === i ? 'bg-[var(--mn-accent)] border-[var(--mn-accent)] scale-110' : 'bg-[var(--mn-surface)] border-[var(--mn-border)]',
              ].join(' ')}>
                {showIdx === i ? item : '?'}
              </div>
            ))}
          </div>
          {phase === 'input' && (
            <div className="grid grid-cols-5 gap-2">
              {ITEMS.slice(0, 10).map((item) => (
                <button key={item} onClick={() => pick(item)}
                  className="aspect-square text-2xl rounded-[var(--mn-radius-lg)] bg-[var(--mn-surface)] border-2 border-[var(--mn-border)] hover:border-[var(--mn-accent)] transition-all">
                  {item}
                </button>
              ))}
            </div>
          )}
          {phase === 'result' && (
            <p className={`text-center text-lg font-semibold ${result ? 'text-[var(--mn-success)]' : 'text-[var(--mn-error)]'}`}>
              {result ? t('games.correct') : t('games.incorrect')}
            </p>
          )}
          <div className="flex justify-center gap-6 text-sm text-[var(--mn-text-muted)]">
            <span>✓ {correct}</span><span>✗ {incorrect}</span>
          </div>
        </div>
      )}
      {phase === 'done' && (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🎉</div>
          <h2 className="text-xl font-bold text-[var(--mn-text)]">{t('games.sessionComplete')}</h2>
          <p className="text-[var(--mn-text-muted)]">{correct} / {correct + incorrect}</p>
          <Button size="lg" onClick={finish}>{t('common.back')}</Button>
        </Card>
      )}
    </PageContainer>
  )
}

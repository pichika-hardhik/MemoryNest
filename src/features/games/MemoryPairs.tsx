// @ts-nocheck
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'

const EMOJIS = ['🌸','🦋','🌈','⭐','🍎','🐘','🎵','🏡']

interface CardItem { id: number; emoji: string; matched: boolean; flipped: boolean }

function makeCards(): CardItem[] {
  const pairs = [...EMOJIS, ...EMOJIS]
    .map((emoji, i) => ({ id: i, emoji, matched: false, flipped: false }))
    .sort(() => Math.random() - 0.5)
  return pairs
}

export default function MemoryPairs() {
  const { patientId } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [cards, setCards] = useState<CardItem[]>([])
  const [playing, setPlaying] = useState(false)
  const [flipped, setFlipped] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [matched, setMatched] = useState(0)
  const [done, setDone] = useState(false)

  function startGame() {
    setCards(makeCards())
    setPlaying(true)
    setFlipped([])
    setMoves(0)
    setMatched(0)
    setDone(false)
  }

  function flip(id: number) {
    if (flipped.length === 2) return
    const card = cards[id]
    if (card.flipped || card.matched) return
    const newFlipped = [...flipped, id]
    setCards((c) => c.map((x, i) => i === id ? { ...x, flipped: true } : x))
    setFlipped(newFlipped)
    if (newFlipped.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = newFlipped
      if (cards[a].emoji === cards[b].emoji) {
        setCards((c) => c.map((x, i) =>
          i === a || i === b ? { ...x, matched: true } : x))
        const newMatched = matched + 1
        setMatched(newMatched)
        setFlipped([])
        if (newMatched === EMOJIS.length) setDone(true)
      } else {
        setTimeout(() => {
          setCards((c) => c.map((x, i) =>
            i === a || i === b ? { ...x, flipped: false } : x))
          setFlipped([])
        }, 900)
      }
    }
  }

  async function finish() {
    if (!patientId) return
    await supabase.from('game_sessions').insert({
      patient_id: patientId, game_type: 'memory_pairs', difficulty: 1,
      correct_answers: matched, incorrect_answers: moves - matched,
    })
    navigate('/patient/games')
  }

  return (
    <PageContainer>
      <PageHeader title={t('games.memoryPairs.title')} />
      {!playing ? (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🃏</div>
          <p className="text-[var(--mn-text-muted)]">{t('games.memoryPairs.description')}</p>
          <Button size="lg" onClick={startGame}>{t('games.play')}</Button>
        </Card>
      ) : done ? (
        <Card elevated className="text-center py-10 space-y-4">
          <div className="text-6xl">🎉</div>
          <h2 className="text-xl font-bold text-[var(--mn-text)]">{t('games.sessionComplete')}</h2>
          <p className="text-[var(--mn-text-muted)]">{moves} {t('games.moves')}</p>
          <Button size="lg" onClick={finish}>{t('common.back')}</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-6 text-sm text-[var(--mn-text-muted)]">
            <span>{t('games.moves')}: {moves}</span>
            <span>{t('games.pairs')}: {matched} / {EMOJIS.length}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {cards.map((card, i) => (
              <button key={i} onClick={() => flip(i)}
                className={[
                  'aspect-square rounded-[var(--mn-radius-lg)] text-3xl',
                  'flex items-center justify-center transition-all border-2',
                  card.matched
                    ? 'bg-[var(--mn-success-bg)] border-[var(--mn-success)] opacity-60'
                    : card.flipped
                      ? 'bg-[var(--mn-surface)] border-[var(--mn-accent)]'
                      : 'bg-[var(--mn-accent)] border-transparent hover:opacity-85',
                ].join(' ')}>
                {card.flipped || card.matched ? card.emoji : ''}
              </button>
            ))}
          </div>
        </div>
      )}
    </PageContainer>
  )
}

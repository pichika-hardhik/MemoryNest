// @ts-nocheck
import { useCallback, useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { EmptyState } from '@/components/common/EmptyState'
import { Loading } from '@/components/common/Loading'
import { MOOD_EMOJI, MOOD_COLOR, accuracy } from '@/lib/utils'
import type { MoodType } from '@/types'

export default function Analytics() {
  const { patientId, linkedPatientsLoading } = usePatient()
  const { t } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [gameData, setGameData] = useState<{ name: string; accuracy: number }[]>([])
  const [moodData, setMoodData] = useState<{ mood: MoodType; count: number }[]>([])
  const [weekData, setWeekData] = useState<{ day: string; completed: number }[]>([])

  const load = useCallback(async () => {
    if (!patientId) {
      setGameData([])
      setMoodData([])
      setWeekData([])
      setError(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [
        { data: games, error: gamesErr },
        { data: moods, error: moodsErr },
        { data: completions, error: completionsErr },
      ] = await Promise.all([
        supabase.from('game_sessions').select('*').eq('patient_id', patientId),
        supabase.from('moods').select('mood').eq('patient_id', patientId).order('created_at', { ascending: false }).limit(30),
        supabase.from('routine_completions').select('completed_at').eq('patient_id', patientId).order('completed_at', { ascending: false }).limit(50),
      ])

      if (gamesErr) throw gamesErr
      if (moodsErr) throw moodsErr
      if (completionsErr) throw completionsErr

      // Game accuracy per type
      const byType: Record<string, { correct: number; total: number }> = {}
      games?.forEach((g) => {
        if (!byType[g.game_type]) byType[g.game_type] = { correct: 0, total: 0 }
        byType[g.game_type].correct += g.correct_answers
        byType[g.game_type].total += g.correct_answers + g.incorrect_answers
      })
      setGameData(Object.entries(byType).map(([name, v]) => ({ name: name.replace(/_/g,' '), accuracy: accuracy(v.correct, v.total) })))

      // Mood counts
      const moodCounts: Partial<Record<MoodType, number>> = {}
      moods?.forEach((m) => { const k = m.mood as MoodType; moodCounts[k] = (moodCounts[k] ?? 0) + 1 })
      setMoodData(Object.entries(moodCounts).map(([mood, count]) => ({ mood: mood as MoodType, count: count ?? 0 })))

      // Weekly completions
      const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
      const counts: number[] = new Array(7).fill(0)
      completions?.forEach((c) => { const d = new Date(c.completed_at); counts[d.getDay()]++ })
      setWeekData(days.map((day, i) => ({ day, completed: counts[i] })))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }, [patientId, t])

  useEffect(() => {
    if (!linkedPatientsLoading) load()
  }, [linkedPatientsLoading, load])

  if (linkedPatientsLoading || loading) return <Loading size="lg" fullScreen />

  if (!patientId) {
    return (
      <PageContainer>
        <PageHeader title={t('analytics.title')} subtitle={t('analytics.note')} />
        <EmptyState icon="📊" title={t('dashboard.selectPatientPrompt')} />
      </PageContainer>
    )
  }

  const hasAnyData =
    gameData.length > 0 ||
    moodData.length > 0 ||
    weekData.some((d) => d.completed > 0)

  return (
    <PageContainer>
      <PageHeader title={t('analytics.title')} subtitle={t('analytics.note')} />

      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={load}>{t('common.retry')}</Button>
        </div>
      )}

      {!error && !hasAnyData ? (
        <EmptyState icon="📊" title={t('dashboard.noActivity')} />
      ) : (
        <div className="space-y-6">
        {/* Weekly comparison */}
        <Card elevated>
          <h3 className="font-semibold text-[var(--mn-text)] mb-4">{t('analytics.weeklyComparison')}</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weekData}>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--mn-text-muted)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--mn-text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--mn-surface)', border: '1px solid var(--mn-border)', borderRadius: 8 }} />
              <Bar dataKey="completed" fill="var(--mn-accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Game performance */}
        {gameData.length > 0 && (
          <Card elevated>
            <h3 className="font-semibold text-[var(--mn-text)] mb-4">{t('analytics.gamePerformance')}</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={gameData} layout="vertical">
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--mn-text-muted)' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--mn-text-muted)' }} width={100} />
                <Tooltip contentStyle={{ background: 'var(--mn-surface)', border: '1px solid var(--mn-border)', borderRadius: 8 }} />
                <Bar dataKey="accuracy" fill="var(--mn-accent)" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Mood history */}
        {moodData.length > 0 && (
          <Card elevated>
            <h3 className="font-semibold text-[var(--mn-text)] mb-4">{t('analytics.moodHistory')}</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={moodData} dataKey="count" nameKey="mood" cx="50%" cy="50%" outerRadius={70} label={({ mood }) => MOOD_EMOJI[mood as MoodType]}>
                  {moodData.map(({ mood }, i) => (
                    <Cell key={i} fill={MOOD_COLOR[mood]} />
                  ))}
                </Pie>
                <Legend formatter={(value) => t(`moods.${value}`)} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}
        </div>
      )}
    </PageContainer>
  )
}

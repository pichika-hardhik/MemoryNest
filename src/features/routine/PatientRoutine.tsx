// @ts-nocheck
import { useEffect, useState } from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Card } from '@/components/common/Card'
import { Loading } from '@/components/common/Loading'
import { EmptyState } from '@/components/common/EmptyState'
import { formatTimeString, today } from '@/lib/utils'
import type { Routine } from '@/types'

export default function PatientRoutine() {
  const { patientId } = usePatient()
  const { t } = useLanguage()

  const [routines, setRoutines] = useState<Routine[]>([])
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!patientId) { setLoading(false); return }
    setLoading(true)
    Promise.all([
      supabase.from('routines').select('*').eq('patient_id', patientId).order('time'),
      supabase.from('routine_completions').select('routine_id')
        .eq('patient_id', patientId).eq('completion_date', today()),
    ]).then(([{ data: r }, { data: c }]) => {
      if (r) setRoutines(r.map((x) => ({ id: x.id, patientId: x.patient_id, title: x.title, time: x.time, createdAt: x.created_at })))
      if (c) setCompleted(new Set(c.map((x) => x.routine_id)))
      setLoading(false)
    })
  }, [patientId])

  async function markDone(id: string) {
    if (completed.has(id) || !patientId) return
    await supabase.from('routine_completions').insert({ routine_id: id, patient_id: patientId, completion_date: today() })
    setCompleted((s) => new Set([...s, id]))
  }

  if (loading) return <Loading size="lg" fullScreen />

  return (
    <PageContainer>
      <PageHeader title={t('routine.title')} />
      {routines.length === 0 ? (
        <EmptyState icon="📅" title={t('routine.noRoutine')} />
      ) : (
        <div className="space-y-3">
          {routines.map((r) => {
            const done = completed.has(r.id)
            return (
              <Card key={r.id} className={done ? 'opacity-65' : ''}>
                <div className="flex items-center gap-4">
                  <button onClick={() => markDone(r.id)} disabled={done}
                    aria-label={done ? t('routine.done') : t('routine.markDone')}
                    className="text-[var(--mn-accent)] flex-shrink-0 min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full hover:bg-[var(--mn-surface-alt)] transition-colors">
                    {done ? <CheckCircle2 size={32} /> : <Circle size={32} />}
                  </button>
                  <div className="flex-1">
                    <p className={`text-lg font-semibold ${done ? 'line-through text-[var(--mn-text-muted)]' : 'text-[var(--mn-text)]'}`}>
                      {r.title}
                    </p>
                    <p className="text-base text-[var(--mn-text-muted)]">{formatTimeString(r.time)}</p>
                  </div>
                  {done && (
                    <span className="text-sm bg-[var(--mn-success-bg)] text-[var(--mn-success)] px-3 py-1.5 rounded-full font-semibold">
                      {t('routine.done')}
                    </span>
                  )}
                </div>
              </Card>
            )
          })}
          <p className="text-center text-base font-medium text-[var(--mn-text-muted)] pt-3">
            {completed.size} / {routines.length} completed today
          </p>
        </div>
      )}
    </PageContainer>
  )
}

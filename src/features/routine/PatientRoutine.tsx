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
    if (!patientId) return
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
              <Card key={r.id} className={done ? 'opacity-60' : ''}>
                <div className="flex items-center gap-4">
                  <button onClick={() => markDone(r.id)} disabled={done}
                    className="text-[var(--mn-accent)] flex-shrink-0">
                    {done ? <CheckCircle2 size={28} /> : <Circle size={28} />}
                  </button>
                  <div className="flex-1">
                    <p className={`font-medium ${done ? 'line-through text-[var(--mn-text-muted)]' : 'text-[var(--mn-text)]'}`}>
                      {r.title}
                    </p>
                    <p className="text-sm text-[var(--mn-text-muted)]">{formatTimeString(r.time)}</p>
                  </div>
                  {done && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                      {t('routine.done')}
                    </span>
                  )}
                </div>
              </Card>
            )
          })}
          <p className="text-center text-sm text-[var(--mn-text-muted)] pt-2">
            {completed.size} / {routines.length} completed today
          </p>
        </div>
      )}
    </PageContainer>
  )
}

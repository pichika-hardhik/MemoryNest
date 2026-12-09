// @ts-nocheck
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Modal, ConfirmModal } from '@/components/common/Modal'
import { Input } from '@/components/common/Input'
import { EmptyState } from '@/components/common/EmptyState'
import { Loading } from '@/components/common/Loading'
import { formatTimeString } from '@/lib/utils'
import type { Routine } from '@/types'

export default function CaregiverRoutine() {
  const { patientId, linkedPatientsLoading } = usePatient()
  const { t } = useLanguage()

  const [routines, setRoutines] = useState<Routine[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Routine | null>(null)
  const [deleting, setDeleting] = useState<Routine | null>(null)
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('09:00')
  const [saving, setSaving] = useState(false)

  async function load() {
    if (!patientId) {
      setRoutines([])
      setError(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data, error: queryError } = await supabase
        .from('routines')
        .select('*')
        .eq('patient_id', patientId)
        .order('time')
      if (queryError) throw queryError
      setRoutines((data ?? []).map((r) => ({ id: r.id, patientId: r.patient_id, title: r.title, time: r.time, createdAt: r.created_at })))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!linkedPatientsLoading) load()
  }, [patientId, linkedPatientsLoading])

  function openAdd() { setEditing(null); setTitle(''); setTime('09:00'); setModalOpen(true) }
  function openEdit(r: Routine) { setEditing(r); setTitle(r.title); setTime(r.time.slice(0,5)); setModalOpen(true) }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!patientId) return
    setSaving(true)
    if (editing) {
      await supabase.from('routines').update({ title, time }).eq('id', editing.id)
    } else {
      await supabase.from('routines').insert({ patient_id: patientId, title, time })
    }
    await load(); setModalOpen(false); setSaving(false)
  }

  async function confirmDelete() {
    if (!deleting) return
    await supabase.from('routines').delete().eq('id', deleting.id)
    await load(); setDeleting(null)
  }

  if (linkedPatientsLoading || loading) return <Loading size="lg" fullScreen />

  if (!patientId) {
    return (
      <PageContainer>
        <PageHeader title={t('routine.title')} />
        <EmptyState icon="📅" title={t('dashboard.selectPatientPrompt')} />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title={t('routine.title')}
        action={<Button leftIcon={<Plus size={16} />} onClick={openAdd}>{t('routine.addActivity')}</Button>} />

      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={load}>{t('common.retry')}</Button>
        </div>
      )}

      {routines.length === 0 ? (
        <EmptyState icon="📅" title={t('routine.noRoutine')}
          action={<Button onClick={openAdd}>{t('routine.addActivity')}</Button>} />
      ) : (
        <div className="space-y-3">
          {routines.map((r) => (
            <Card key={r.id}>
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm text-[var(--mn-accent)] w-16 flex-shrink-0">
                  {formatTimeString(r.time)}
                </span>
                <span className="flex-1 font-medium text-[var(--mn-text)]">{r.title}</span>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(r)}
                    className="p-2 rounded-[var(--mn-radius-sm)] hover:bg-[var(--mn-bg-alt)] text-[var(--mn-text-muted)]">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => setDeleting(r)}
                    className="p-2 rounded-[var(--mn-radius-sm)] hover:bg-[var(--mn-error-bg)] text-[var(--mn-error)]">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? t('routine.editActivity') : t('routine.addActivity')}>
        <form onSubmit={save} className="space-y-4">
          <Input label={t('routine.activityName')} value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input label={t('routine.time')} type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!deleting} onClose={() => setDeleting(null)} onConfirm={confirmDelete}
        title={t('routine.deleteActivity')} message={`Delete "${deleting?.title}"?`}
        confirmLabel={t('common.delete')} danger />
    </PageContainer>
  )
}

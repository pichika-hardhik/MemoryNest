// @ts-nocheck
import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Modal } from '@/components/common/Modal'
import { Select, Textarea } from '@/components/common/Input'
import { Badge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { Loading } from '@/components/common/Loading'
import type { CaregiverNote, CareNoteCategory } from '@/types'

const CATEGORIES: CareNoteCategory[] = ['engagement','response_to_activities','mood_changes','family_interactions','activities_enjoyed']

export default function CaregiverNotes() {
  const { user } = useAuth()
  const { patientId, linkedPatientsLoading } = usePatient()
  const { t } = useLanguage()

  const [notes, setNotes] = useState<CaregiverNote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [category, setCategory] = useState<CareNoteCategory>('engagement')
  const [observation, setObservation] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    if (!patientId) {
      setNotes([])
      setError(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data, error: queryError } = await supabase
        .from('caregiver_notes')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
      if (queryError) throw queryError
      setNotes((data ?? []).map((n) => ({ id: n.id, patientId: n.patient_id, caregiverId: n.caregiver_id, category: n.category as CareNoteCategory, observation: n.observation, createdAt: n.created_at })))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!linkedPatientsLoading) load()
  }, [patientId, linkedPatientsLoading])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!patientId || !user) return
    setSaving(true)
    await supabase.from('caregiver_notes').insert({ patient_id: patientId, caregiver_id: user.id, category, observation })
    await load(); setModalOpen(false); setObservation(''); setSaving(false)
  }

  if (linkedPatientsLoading || loading) return <Loading size="lg" fullScreen />

  if (!patientId) {
    return (
      <PageContainer>
        <PageHeader title={t('notes.title')} />
        <EmptyState icon="📝" title={t('dashboard.selectPatientPrompt')} />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title={t('notes.title')}
        action={<Button leftIcon={<Plus size={16} />} onClick={() => setModalOpen(true)}>{t('notes.addNote')}</Button>} />

      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={load}>{t('common.retry')}</Button>
        </div>
      )}

      {notes.length === 0 ? (
        <EmptyState icon="📝" title={t('notes.noNotes')}
          action={<Button onClick={() => setModalOpen(true)}>{t('notes.addNote')}</Button>} />
      ) : (
        <div className="space-y-4">
          {notes.map((n) => (
            <Card key={n.id}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <Badge variant="info">{t(`notes.categories.${n.category}`)}</Badge>
                <span className="text-xs text-[var(--mn-text-muted)]">
                  {new Date(n.createdAt).toLocaleDateString()} {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-[var(--mn-text)] text-sm leading-relaxed">{n.observation}</p>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t('notes.addNote')}>
        <form onSubmit={save} className="space-y-4">
          <Select label={t('notes.category')} value={category}
            onChange={(e) => setCategory(e.target.value as CareNoteCategory)}
            options={CATEGORIES.map((c) => ({ value: c, label: t(`notes.categories.${c}`) }))} />
          <Textarea label={t('notes.observation')} value={observation}
            onChange={(e) => setObservation(e.target.value)} required rows={4} />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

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
import { storagePath, uniqueFilename } from '@/lib/utils'
import type { FamilyMember } from '@/types'

export default function FamilyManager() {
  const { patientId, linkedPatientsLoading } = usePatient()
  const { t } = useLanguage()

  const [members, setMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<FamilyMember | null>(null)
  const [deleting, setDeleting] = useState<FamilyMember | null>(null)
  const [name, setName] = useState('')
  const [relationship, setRelationship] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  async function load() {
    if (!patientId) {
      setMembers([])
      setError(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data, error: queryError } = await supabase
        .from('family_members')
        .select('*')
        .eq('patient_id', patientId)
      if (queryError) throw queryError
      const enriched: FamilyMember[] = await Promise.all((data ?? []).map(async (m) => {
        let photoUrl: string | undefined
        if (m.photo_path) {
          const { data: u } = await supabase.storage.from('patient-photos').createSignedUrl(m.photo_path, 3600)
          photoUrl = u?.signedUrl
        }
        return { id: m.id, patientId: m.patient_id, name: m.name, relationship: m.relationship, photoPath: m.photo_path ?? undefined, photoUrl }
      }))
      setMembers(enriched)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!linkedPatientsLoading) load()
  }, [patientId, linkedPatientsLoading])

  function openAdd() { setEditing(null); setName(''); setRelationship(''); setPhotoFile(null); setModalOpen(true) }
  function openEdit(m: FamilyMember) { setEditing(m); setName(m.name); setRelationship(m.relationship); setPhotoFile(null); setModalOpen(true) }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!patientId) return
    setSaving(true)
    let photo_path = editing?.photoPath ?? null
    if (photoFile) {
      const path = storagePath(patientId, 'family', uniqueFilename(photoFile.name))
      await supabase.storage.from('patient-photos').upload(path, photoFile)
      photo_path = path
    }
    if (editing) await supabase.from('family_members').update({ name, relationship, photo_path }).eq('id', editing.id)
    else await supabase.from('family_members').insert({ patient_id: patientId, name, relationship, photo_path })
    await load(); setModalOpen(false); setSaving(false)
  }

  async function confirmDelete() {
    if (!deleting) return
    if (deleting.photoPath) await supabase.storage.from('patient-photos').remove([deleting.photoPath])
    await supabase.from('family_members').delete().eq('id', deleting.id)
    await load(); setDeleting(null)
  }

  if (linkedPatientsLoading || loading) return <Loading size="lg" fullScreen />

  if (!patientId) {
    return (
      <PageContainer>
        <PageHeader title={t('family.title')} />
        <EmptyState icon="👨‍👩‍👧" title={t('dashboard.selectPatientPrompt')} />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title={t('family.title')}
        action={<Button leftIcon={<Plus size={16} />} onClick={openAdd}>{t('family.addMember')}</Button>} />

      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={load}>{t('common.retry')}</Button>
        </div>
      )}

      {members.length === 0 ? (
        <EmptyState icon="👨‍👩‍👧" title={t('family.noMembers')}
          action={<Button onClick={openAdd}>{t('family.addMember')}</Button>} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {members.map((m) => (
            <Card key={m.id} className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-[var(--mn-bg-alt)] mb-3 flex items-center justify-center">
                {m.photoUrl ? <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" /> : <span className="text-4xl">👤</span>}
              </div>
              <p className="font-semibold text-[var(--mn-text)]">{m.name}</p>
              <p className="text-sm text-[var(--mn-text-muted)]">{m.relationship}</p>
              <div className="flex gap-2 justify-center mt-3">
                <button onClick={() => openEdit(m)} className="p-1.5 rounded hover:bg-[var(--mn-bg-alt)] text-[var(--mn-text-muted)]"><Pencil size={14} /></button>
                <button onClick={() => setDeleting(m)} className="p-1.5 rounded hover:bg-[var(--mn-error-bg)] text-[var(--mn-error)]"><Trash2 size={14} /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? t('family.editMember') : t('family.addMember')}>
        <form onSubmit={save} className="space-y-4">
          <Input label={t('family.name')} value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label={t('family.relationship')} placeholder="e.g. Daughter, Son" value={relationship} onChange={(e) => setRelationship(e.target.value)} required />
          <div>
            <label className="text-sm font-medium text-[var(--mn-text)] block mb-1.5">{t('family.photo')}</label>
            <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)} className="text-sm text-[var(--mn-text-muted)]" />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!deleting} onClose={() => setDeleting(null)} onConfirm={confirmDelete}
        title={t('family.deleteMember')} message={`Remove ${deleting?.name}?`} confirmLabel={t('common.delete')} danger />
    </PageContainer>
  )
}

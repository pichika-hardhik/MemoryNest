// @ts-nocheck
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Modal, ConfirmModal } from '@/components/common/Modal'
import { Input, Select, Textarea } from '@/components/common/Input'
import { Badge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { Loading } from '@/components/common/Loading'
import { storagePath, uniqueFilename } from '@/lib/utils'
import type { Memory, MemoryCategory } from '@/types'

const CATEGORIES: MemoryCategory[] = ['family','childhood','school','work','festivals','hobbies','places','other']

export default function MemoryLibrary() {
  const { patientId, linkedPatientsLoading } = usePatient()
  const { t } = useLanguage()

  const [memories, setMemories] = useState<Memory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Memory | null>(null)
  const [deleting, setDeleting] = useState<Memory | null>(null)
  const [form, setForm] = useState({ title: '', category: 'family' as MemoryCategory, year: '', description: '', people: '' })
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  async function load() {
    if (!patientId) {
      setMemories([])
      setError(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data, error: queryError } = await supabase
        .from('memories')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
      if (queryError) throw queryError
      const enriched: Memory[] = await Promise.all((data ?? []).map(async (m) => {
        let photoUrl: string | undefined
        if (m.photo_path) {
          const { data: u } = await supabase.storage.from('patient-photos').createSignedUrl(m.photo_path, 3600)
          photoUrl = u?.signedUrl
        }
        return { id: m.id, patientId: m.patient_id, title: m.title, category: m.category as MemoryCategory,
          people: m.people ?? [], year: m.year ?? undefined, description: m.description ?? undefined,
          photoPath: m.photo_path ?? undefined, photoUrl, createdAt: m.created_at }
      }))
      setMemories(enriched)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!linkedPatientsLoading) load()
  }, [patientId, linkedPatientsLoading])

  function openAdd() {
    setEditing(null)
    setForm({ title: '', category: 'family', year: '', description: '', people: '' })
    setPhotoFile(null); setModalOpen(true)
  }

  function openEdit(m: Memory) {
    setEditing(m)
    setForm({ title: m.title, category: m.category, year: m.year ?? '', description: m.description ?? '', people: m.people.join(', ') })
    setPhotoFile(null); setModalOpen(true)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!patientId) return
    setSaving(true)
    let photo_path = editing?.photoPath ?? null
    if (photoFile) {
      const path = storagePath(patientId, 'memories', uniqueFilename(photoFile.name))
      await supabase.storage.from('patient-photos').upload(path, photoFile)
      photo_path = path
    }
    const payload = {
      title: form.title, category: form.category,
      people: form.people.split(',').map((p) => p.trim()).filter(Boolean),
      year: form.year || null, description: form.description || null, photo_path,
    }
    if (editing) await supabase.from('memories').update(payload).eq('id', editing.id)
    else await supabase.from('memories').insert({ patient_id: patientId, ...payload })
    await load(); setModalOpen(false); setSaving(false)
  }

  async function confirmDelete() {
    if (!deleting) return
    if (deleting.photoPath) await supabase.storage.from('patient-photos').remove([deleting.photoPath])
    await supabase.from('memories').delete().eq('id', deleting.id)
    await load(); setDeleting(null)
  }

  const filtered = memories.filter((m) => m.title.toLowerCase().includes(search.toLowerCase()))
  if (linkedPatientsLoading || loading) return <Loading size="lg" fullScreen />

  if (!patientId) {
    return (
      <PageContainer>
        <PageHeader title={t('library.title')} />
        <EmptyState icon="📸" title={t('dashboard.selectPatientPrompt')} />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title={t('library.title')}
        action={<Button leftIcon={<Plus size={16} />} onClick={openAdd}>{t('library.addMemory')}</Button>} />
      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={load}>{t('common.retry')}</Button>
        </div>
      )}
      <Input placeholder={t('library.search')} value={search} onChange={(e) => setSearch(e.target.value)}
        leftAdornment={<Search size={16} />} className="mb-6" />

      {filtered.length === 0 ? (
        <EmptyState icon="📸" title={t('library.noMemories')}
          action={<Button onClick={openAdd}>{t('library.addMemory')}</Button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((m) => (
            <Card key={m.id}>
              <div className="flex gap-3">
                <div className="w-20 h-20 rounded-[var(--mn-radius-lg)] overflow-hidden bg-[var(--mn-bg-alt)] flex-shrink-0 flex items-center justify-center">
                  {m.photoUrl ? <img src={m.photoUrl} alt={m.title} className="w-full h-full object-cover" /> : <span className="text-3xl">📸</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--mn-text)] truncate">{m.title}</p>
                  <Badge className="mt-1">{t(`library.categories.${m.category}`)}</Badge>
                  {m.year && <p className="text-xs text-[var(--mn-text-muted)] mt-1">{m.year}</p>}
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => openEdit(m)} className="p-1.5 rounded hover:bg-[var(--mn-bg-alt)] text-[var(--mn-text-muted)]"><Pencil size={14} /></button>
                  <button onClick={() => setDeleting(m)} className="p-1.5 rounded hover:bg-[var(--mn-error-bg)] text-[var(--mn-error)]"><Trash2 size={14} /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? t('library.editMemory') : t('library.addMemory')}>
        <form onSubmit={save} className="space-y-4">
          <Input label={t('library.search').replace('…','')} placeholder="Memory title" value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
          <Select label={t('library.category')} value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as MemoryCategory }))}
            options={CATEGORIES.map((c) => ({ value: c, label: t(`library.categories.${c}`) }))} />
          <Input label={t('library.year')} type="text" placeholder="e.g. 1985" value={form.year}
            onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} />
          <Input label={t('library.people')} placeholder="e.g. Mum, Dad" value={form.people}
            onChange={(e) => setForm((f) => ({ ...f, people: e.target.value }))} />
          <Textarea label={t('library.description')} value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <div>
            <label className="text-sm font-medium text-[var(--mn-text)] block mb-1.5">{t('library.photo')}</label>
            <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              className="text-sm text-[var(--mn-text-muted)]" />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!deleting} onClose={() => setDeleting(null)} onConfirm={confirmDelete}
        title={t('library.deleteMemory')} message={`Delete "${deleting?.title}"?`}
        confirmLabel={t('common.delete')} danger />
    </PageContainer>
  )
}

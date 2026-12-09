// @ts-nocheck
import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Input } from '@/components/common/Input'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Loading } from '@/components/common/Loading'
import { EmptyState } from '@/components/common/EmptyState'
import { Modal } from '@/components/common/Modal'
import type { Memory } from '@/types'

export default function PatientLibrary() {
  const { patientId } = usePatient()
  const { t } = useLanguage()

  const [memories, setMemories] = useState<Memory[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Memory | null>(null)

  useEffect(() => {
    if (!patientId) { setLoading(false); return }
    setLoading(true)
    supabase.from('memories').select('*').eq('patient_id', patientId).order('created_at', { ascending: false })
      .then(async ({ data }) => {
        if (!data) return setLoading(false)
        const enriched: Memory[] = await Promise.all(data.map(async (m) => {
          let photoUrl: string | undefined
          if (m.photo_path) {
            const { data: u } = await supabase.storage.from('patient-photos').createSignedUrl(m.photo_path, 3600)
            photoUrl = u?.signedUrl
          }
          return { id: m.id, patientId: m.patient_id, title: m.title, category: m.category as Memory['category'],
            people: m.people ?? [], year: m.year ?? undefined, description: m.description ?? undefined,
            photoPath: m.photo_path ?? undefined, photoUrl, createdAt: m.created_at }
        }))
        setMemories(enriched)
        setLoading(false)
      })
  }, [patientId])

  const filtered = memories.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    m.description?.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <Loading size="lg" fullScreen />

  return (
    <PageContainer>
      <PageHeader title={t('library.title')} />
      <Input placeholder={t('library.search')} value={search}
        onChange={(e) => setSearch(e.target.value)} leftAdornment={<Search size={16} />}
        className="mb-6" />

      {filtered.length === 0 ? (
        <EmptyState icon="📸" title={t('library.noMemories')} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <button key={m.id} onClick={() => setSelected(m)}
              className="text-left rounded-[var(--mn-radius-lg)] overflow-hidden border border-[var(--mn-border)] hover:border-[var(--mn-accent)] transition-all hover:scale-[1.02] bg-[var(--mn-surface)]">
              <div className="aspect-square bg-[var(--mn-bg-alt)] flex items-center justify-center">
                {m.photoUrl ? (
                  <img src={m.photoUrl} alt={m.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">📸</span>
                )}
              </div>
              <div className="p-4">
                <p className="font-semibold text-base text-[var(--mn-text)] truncate">{m.title}</p>
                {m.year && <p className="text-sm text-[var(--mn-text-muted)] mt-0.5">{m.year}</p>}
                <Badge className="mt-2">{t(`library.categories.${m.category}`)}</Badge>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.title}>
        {selected && (
          <div className="space-y-4">
            {selected.photoUrl && (
              <img src={selected.photoUrl} alt={selected.title}
                className="w-full max-h-64 object-cover rounded-[var(--mn-radius-lg)]" />
            )}
            {selected.year && <p className="text-base text-[var(--mn-text-muted)]">📅 {selected.year}</p>}
            {selected.people.length > 0 && (
              <p className="text-base text-[var(--mn-text)]">👥 {selected.people.join(', ')}</p>
            )}
            {selected.description && <p className="text-lg leading-relaxed text-[var(--mn-text)]">{selected.description}</p>}
          </div>
        )}
      </Modal>
    </PageContainer>
  )
}

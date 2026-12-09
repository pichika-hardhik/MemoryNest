// @ts-nocheck
import { useEffect, useState } from 'react'
import { Plus, Pencil } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { useTheme } from '@/contexts/ThemeContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Modal } from '@/components/common/Modal'
import { Input, Select } from '@/components/common/Input'
import { Loading } from '@/components/common/Loading'
import type { CareContact, Language, Theme } from '@/types'

export default function Settings() {
  const { patientId, linkedPatientsLoading } = usePatient()
  const { t, language, setLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()

  const [contacts, setContacts] = useState<CareContact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editContact, setEditContact] = useState<CareContact | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', contactType: 'primary' as 'primary'|'emergency' })
  const [saving, setSaving] = useState(false)

  async function loadContacts() {
    if (!patientId) {
      setContacts([])
      setError(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data, error: queryError } = await supabase
        .from('care_contacts')
        .select('*')
        .eq('patient_id', patientId)
      if (queryError) throw queryError
      setContacts((data ?? []).map((c) => ({ id: c.id, patientId: c.patient_id, contactType: c.contact_type as 'primary'|'emergency', name: c.name, phone: c.phone })))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!linkedPatientsLoading) loadContacts()
  }, [patientId, linkedPatientsLoading])

  function openAdd() { setEditContact(null); setForm({ name: '', phone: '', contactType: 'primary' }); setModalOpen(true) }
  function openEdit(c: CareContact) { setEditContact(c); setForm({ name: c.name, phone: c.phone, contactType: c.contactType }); setModalOpen(true) }

  async function saveContact(e: React.FormEvent) {
    e.preventDefault()
    if (!patientId) return
    setSaving(true)
    if (editContact) {
      await supabase.from('care_contacts').update({ name: form.name, phone: form.phone, contact_type: form.contactType }).eq('id', editContact.id)
    } else {
      await supabase.from('care_contacts').insert({ patient_id: patientId, name: form.name, phone: form.phone, contact_type: form.contactType })
    }
    await loadContacts(); setModalOpen(false); setSaving(false)
  }

  return (
    <PageContainer>
      <PageHeader title={t('settings.title')} />

      {/* Language */}
      <Card className="mb-4">
        <h3 className="font-semibold text-[var(--mn-text)] mb-3">{t('settings.language')}</h3>
        <div className="flex flex-wrap gap-3">
          {(['en','te','hi'] as Language[]).map((l) => (
            <button key={l} onClick={() => setLanguage(l)}
              className={['px-4 py-2 rounded-full text-sm font-medium border-2 transition-all',
                language === l ? 'border-[var(--mn-accent)] bg-[var(--mn-accent)] text-[var(--mn-text-on-accent)]' : 'border-[var(--mn-border)] bg-[var(--mn-bg)] text-[var(--mn-text)] hover:border-[var(--mn-accent)]'
              ].join(' ')}>
              {l === 'en' ? '🇬🇧 English' : l === 'te' ? '🇮🇳 తెలుగు' : '🇮🇳 हिन्दी'}
            </button>
          ))}
        </div>
      </Card>

      {/* Theme */}
      <Card className="mb-4">
        <h3 className="font-semibold text-[var(--mn-text)] mb-3">{t('settings.theme')}</h3>
        <div className="flex flex-wrap gap-3">
          {(['light','dark'] as Theme[]).map((th) => (
            <button key={th} onClick={() => setTheme(th)}
              className={['px-4 py-2 rounded-full text-sm font-medium border-2 transition-all',
                theme === th ? 'border-[var(--mn-accent)] bg-[var(--mn-accent)] text-[var(--mn-text-on-accent)]' : 'border-[var(--mn-border)] bg-[var(--mn-bg)] text-[var(--mn-text)] hover:border-[var(--mn-accent)]'
              ].join(' ')}>
              {th === 'light' ? '☀️ ' + t('settings.light') : '🌙 ' + t('settings.dark')}
            </button>
          ))}
        </div>
      </Card>

      {/* Care contacts */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[var(--mn-text)]">{t('settings.careContacts')}</h3>
          {patientId && (
            <Button size="sm" leftIcon={<Plus size={14} />} onClick={openAdd}>{t('common.add')}</Button>
          )}
        </div>
        {linkedPatientsLoading || loading ? (
          <Loading size="sm" className="py-4" />
        ) : !patientId ? (
          <p className="text-sm text-[var(--mn-text-muted)]">{t('dashboard.selectPatientPrompt')}</p>
        ) : error ? (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={loadContacts}>{t('common.retry')}</Button>
          </div>
        ) : contacts.length === 0 ? (
          <p className="text-sm text-[var(--mn-text-muted)]">{t('care.noContacts')}</p>
        ) : (
          <div className="space-y-3">
            {contacts.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 py-2 px-3 rounded-[var(--mn-radius)] bg-[var(--mn-bg-alt)]">
                <div>
                  <span className="text-xs font-medium text-[var(--mn-accent)] uppercase">{c.contactType}</span>
                  <p className="font-medium text-[var(--mn-text)]">{c.name}</p>
                  <p className="text-sm text-[var(--mn-text-muted)]">{c.phone}</p>
                </div>
                <button onClick={() => openEdit(c)} className="p-1.5 rounded hover:bg-[var(--mn-surface)] text-[var(--mn-text-muted)]">
                  <Pencil size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Care contact">
        <form onSubmit={saveContact} className="space-y-4">
          <Select label="Type" value={form.contactType} onChange={(e) => setForm((f) => ({ ...f, contactType: e.target.value as 'primary'|'emergency' }))}
            options={[{ value: 'primary', label: t('care.primaryCarer') }, { value: 'emergency', label: t('care.emergency') }]} />
          <Input label={t('family.name')} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <Input label="Phone" type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}

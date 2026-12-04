// @ts-nocheck
import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card } from '@/components/common/Card'
import { Loading } from '@/components/common/Loading'
import { generateInviteCode } from '@/lib/utils'

export default function PatientProfile() {
  const { user } = useAuth()
  const { patient, patientId, refresh } = usePatient()
  const { t } = useLanguage()

  const [form, setForm] = useState({ name: '', age: '', notes: '', favouriteFood: '', favouriteSong: '', favouriteHobby: '', favouritePlace: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [inviteCode, setInviteCode] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (patient) setForm({ name: patient.name, age: String(patient.age), notes: patient.notes ?? '',
      favouriteFood: patient.favouriteFood ?? '', favouriteSong: patient.favouriteSong ?? '',
      favouriteHobby: patient.favouriteHobby ?? '', favouritePlace: patient.favouritePlace ?? '' })
  }, [patient])

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    if (!patientId) return
    setSaving(true)
    if (patient) {
      await supabase.from('patients').update({
        name: form.name, age: parseInt(form.age), notes: form.notes || null,
        favourite_food: form.favouriteFood || null, favourite_song: form.favouriteSong || null,
        favourite_hobby: form.favouriteHobby || null, favourite_place: form.favouritePlace || null,
      }).eq('id', patientId)
    } else {
      const { data } = await supabase.from('patients').insert({
        name: form.name, age: parseInt(form.age), notes: form.notes || null,
      }).select().single()
      if (data && user) {
        await supabase.from('caregiver_patient_relationships').insert({ caregiver_id: user.id, patient_id: data.id, relationship: 'caregiver' })
      }
    }
    await refresh(); setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function generateCode() {
    if (!patientId || !user) return
    const code = generateInviteCode()
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    await supabase.from('patient_invitations').insert({ patient_id: patientId, code, created_by: user.id, expires_at: expires })
    setInviteCode(code)
  }

  async function copyCode() {
    await navigator.clipboard.writeText(inviteCode)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  return (
    <PageContainer>
      <PageHeader title={t('nav.profile')} />
      <form onSubmit={saveProfile} className="space-y-4">
        <Input label="Full name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
        <Input label="Age" type="number" min="1" max="120" value={form.age} onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))} required />
        <Input label="Notes" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
        <Input label="Favourite food" value={form.favouriteFood} onChange={(e) => setForm((f) => ({ ...f, favouriteFood: e.target.value }))} />
        <Input label="Favourite song" value={form.favouriteSong} onChange={(e) => setForm((f) => ({ ...f, favouriteSong: e.target.value }))} />
        <Input label="Favourite hobby" value={form.favouriteHobby} onChange={(e) => setForm((f) => ({ ...f, favouriteHobby: e.target.value }))} />
        <Input label="Favourite place" value={form.favouritePlace} onChange={(e) => setForm((f) => ({ ...f, favouritePlace: e.target.value }))} />
        <Button type="submit" loading={saving} fullWidth size="lg">
          {saved ? t('settings.saved') : t('common.save')}
        </Button>
      </form>

      {patientId && (
        <Card className="mt-8" elevated>
          <h3 className="font-semibold text-[var(--mn-text)] mb-3">{t('settings.invitePatient')}</h3>
          <p className="text-sm text-[var(--mn-text-muted)] mb-4">{t('settings.generateCode')}</p>
          {inviteCode ? (
            <div className="flex gap-3 items-center">
              <code className="flex-1 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-bg-alt)] font-mono text-lg tracking-widest text-[var(--mn-accent)]">
                {inviteCode}
              </code>
              <Button variant="secondary" onClick={copyCode}>
                {copied ? t('settings.codeCopied') : 'Copy'}
              </Button>
            </div>
          ) : (
            <Button leftIcon={<Plus size={16} />} onClick={generateCode}>{t('settings.generateCode')}</Button>
          )}
        </Card>
      )}
    </PageContainer>
  )
}

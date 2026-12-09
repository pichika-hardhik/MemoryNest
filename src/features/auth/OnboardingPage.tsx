// @ts-nocheck
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'

export default function OnboardingPage() {
  const { user } = useAuth()
  const { selectPatient, refresh } = usePatient()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [name, setName]   = useState('')
  const [age, setAge]     = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    setError('')
    setSaving(true)
    try {
      // 1. Create the patient record
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .insert({ name: name.trim(), age: parseInt(age) })
        .select()
        .single()

      if (patientError) {
        console.error('[Onboarding] patients insert error:', patientError)
        throw new Error(`Failed to create patient: ${patientError.message} (${patientError.code})`)
      }
      if (!patientData) throw new Error('Failed to create patient: no data returned')

      // 2. Link caregiver → patient
      const { error: relError } = await supabase
        .from('caregiver_patient_relationships')
        .insert({ caregiver_id: user.id, patient_id: patientData.id, relationship: 'caregiver' })

      if (relError) {
        console.error('[Onboarding] relationship insert error:', relError)
        throw new Error(`Failed to link caregiver: ${relError.message} (${relError.code})`)
      }

      // 3. Select the newly created patient, reload linked patients, then open patient dashboard
      sessionStorage.setItem('mn-viewing-patient-id', patientData.id)
      await refresh()
      navigate('/patient/home', { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--mn-bg)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-4 select-none">🪺</div>
          <h1 className="text-3xl font-bold text-[var(--mn-text)]">{t('app.name')}</h1>
        </div>

        {/* Card */}
        <div className="bg-[var(--mn-surface)] rounded-[var(--mn-radius-xl)] border border-[var(--mn-border)] p-8 shadow-[var(--mn-shadow)]">
          {/* Welcome */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-[var(--mn-text)]">
              {t('onboarding.title')}
            </h2>
            <p className="mt-2 text-sm text-[var(--mn-text-muted)]">
              {t('onboarding.subtitle')}
            </p>
          </div>

          {/* Steps indicator */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--mn-accent)] text-white text-xs font-bold flex-shrink-0">
              1
            </div>
            <div className="text-sm font-medium text-[var(--mn-text)]">
              {t('onboarding.step1Label')}
            </div>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t('onboarding.patientName')}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="off"
              leftAdornment={<User size={16} />}
              hint={t('onboarding.patientNameHint')}
            />
            <Input
              label={t('onboarding.patientAge')}
              type="number"
              min="1"
              max="120"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              required
            />
            <Button type="submit" fullWidth size="lg" loading={saving}>
              {saving ? t('common.loading') : t('onboarding.createCta')}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-[var(--mn-text-muted)]">
          {t('onboarding.moreDetailsLater')}
        </p>
      </div>
    </div>
  )
}

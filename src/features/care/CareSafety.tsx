// @ts-nocheck
import { useEffect, useState } from 'react'
import { Phone, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Card } from '@/components/common/Card'
import { Loading } from '@/components/common/Loading'
import type { CareContact } from '@/types'

export default function CareSafety() {
  const { patientId } = usePatient()
  const { t } = useLanguage()
  const [contacts, setContacts] = useState<CareContact[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!patientId) { setLoading(false); return }
    setLoading(true)
    supabase.from('care_contacts').select('*').eq('patient_id', patientId)
      .then(({ data }) => {
        if (data) setContacts(data.map((c) => ({ id: c.id, patientId: c.patient_id, contactType: c.contact_type as 'primary'|'emergency', name: c.name, phone: c.phone })))
        setLoading(false)
      })
  }, [patientId])

  const primary = contacts.find((c) => c.contactType === 'primary')
  const emergency = contacts.find((c) => c.contactType === 'emergency')

  if (loading) return <Loading size="lg" fullScreen />

  return (
    <PageContainer>
      <PageHeader title={t('care.title')} />

      <div className="mb-5 p-5 rounded-[var(--mn-radius-lg)] bg-[var(--mn-warning-bg)] border border-[var(--mn-warning)] flex gap-3">
        <AlertCircle size={22} className="text-[var(--mn-warning)] flex-shrink-0 mt-0.5" />
        <p className="text-base text-[var(--mn-text)] leading-relaxed">{t('care.guidance')}</p>
      </div>

      {!primary && !emergency ? (
        <p className="text-[var(--mn-text-muted)] text-base">{t('care.noContacts')}</p>
      ) : (
        <div className="space-y-4">
          {primary && (
            <Card elevated className="p-6">
              <p className="text-sm font-semibold text-[var(--mn-text-muted)] uppercase tracking-wide mb-3">{t('care.primaryCarer')}</p>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-xl text-[var(--mn-text)]">{primary.name}</p>
                  <p className="text-base text-[var(--mn-text-muted)] mt-0.5">{primary.phone}</p>
                </div>
                <a href={`tel:${primary.phone}`}
                  className="flex items-center gap-2 px-6 py-3.5 min-h-[52px] rounded-full bg-[var(--mn-accent)] text-[var(--mn-text-on-accent)] font-semibold text-base hover:bg-[var(--mn-accent-hover)] transition-colors">
                  <Phone size={18} /> {t('care.call')}
                </a>
              </div>
            </Card>
          )}

          {emergency && (
            <Card elevated surface="accent" className="p-6">
              <p className="text-sm font-semibold uppercase tracking-wide mb-3 opacity-90">{t('care.emergency')}</p>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-xl">{emergency.name}</p>
                  <p className="text-base opacity-90 mt-0.5">{emergency.phone}</p>
                </div>
                <a href={`tel:${emergency.phone}`}
                  className="flex items-center gap-2 px-6 py-3.5 min-h-[52px] rounded-full bg-[var(--mn-bg)] text-[var(--mn-accent)] font-semibold text-base hover:opacity-90 transition-opacity">
                  <Phone size={18} /> {t('care.call')}
                </a>
              </div>
            </Card>
          )}
        </div>
      )}
    </PageContainer>
  )
}

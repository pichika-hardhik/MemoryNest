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
    if (!patientId) return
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

      <div className="mb-4 p-4 rounded-[var(--mn-radius-lg)] bg-[var(--mn-warning-bg)] border border-[var(--mn-warning)] flex gap-3">
        <AlertCircle size={20} className="text-[var(--mn-warning)] flex-shrink-0 mt-0.5" />
        <p className="text-sm text-[var(--mn-text)]">{t('care.guidance')}</p>
      </div>

      {!primary && !emergency ? (
        <p className="text-[var(--mn-text-muted)] text-sm">{t('care.noContacts')}</p>
      ) : (
        <div className="space-y-4">
          {primary && (
            <Card elevated>
              <p className="text-xs font-semibold text-[var(--mn-text-muted)] uppercase tracking-wide mb-3">{t('care.primaryCarer')}</p>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-lg text-[var(--mn-text)]">{primary.name}</p>
                  <p className="text-[var(--mn-text-muted)]">{primary.phone}</p>
                </div>
                <a href={`tel:${primary.phone}`}
                  className="flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--mn-accent)] text-white font-medium text-sm hover:bg-[var(--mn-accent-hover)] transition-colors">
                  <Phone size={16} /> {t('care.call')}
                </a>
              </div>
            </Card>
          )}

          {emergency && (
            <Card elevated surface="accent">
              <p className="text-xs font-semibold uppercase tracking-wide mb-3 opacity-80">{t('care.emergency')}</p>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-lg">{emergency.name}</p>
                  <p className="opacity-80">{emergency.phone}</p>
                </div>
                <a href={`tel:${emergency.phone}`}
                  className="flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[var(--mn-accent)] font-medium text-sm hover:opacity-90 transition-opacity">
                  <Phone size={16} /> {t('care.call')}
                </a>
              </div>
            </Card>
          )}
        </div>
      )}
    </PageContainer>
  )
}

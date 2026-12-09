// @ts-nocheck
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './AuthContext'
import type { Patient } from '@/types'

interface PatientContextValue {
  /** Full list of patients the signed-in caregiver is authorized to access */
  linkedPatients: Patient[]
  linkedPatientsLoading: boolean

  /** The patient currently selected for viewing (null = caregiver view) */
  viewingPatient: Patient | null
  /** Alias kept for backward compatibility with feature pages */
  patient: Patient | null
  patientId: string | null

  /** Set which patient the caregiver is viewing. Null clears back to caregiver view. */
  selectPatient: (id: string | null) => void

  refresh: () => Promise<void>
  setPatientId: (id: string | null) => void
}

const PatientContext = createContext<PatientContextValue | null>(null)

export function PatientProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()

  const [linkedPatients, setLinkedPatients] = useState<Patient[]>([])
  const [loadedForUserId, setLoadedForUserId] = useState<string | null>(null)
  const [loadingPatients, setLoadingPatients] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)

  const linkedPatientsLoading = Boolean(user) && (loadingPatients || loadedForUserId !== user?.id)

  // ── Load the caregiver's authorized patient list ─────────────────────────
  const loadLinkedPatients = useCallback(async () => {
    if (!user) return
    setLoadingPatients(true)
    const { data, error } = await supabase
      .from('caregiver_patient_relationships')
      .select('patient_id, patients(*)')
      .eq('caregiver_id', user.id)

    if (error) {
      console.error('[PatientContext] loadLinkedPatients error:', error.message)
      setLinkedPatients([])
      setViewingId(null)
      setLoadedForUserId(user.id)
      setLoadingPatients(false)
      return
    }

    const patientsList: Patient[] = (data ?? [])
      .filter((row) => row.patients)
      .map((row) => {
        const p = row.patients as any
        return {
          id: p.id,
          name: p.name,
          age: p.age,
          notes: p.notes ?? undefined,
          favouriteFood: p.favourite_food ?? undefined,
          favouriteSong: p.favourite_song ?? undefined,
          favouriteHobby: p.favourite_hobby ?? undefined,
          favouritePlace: p.favourite_place ?? undefined,
          createdAt: p.created_at,
        } as Patient
      })

    setLinkedPatients(patientsList)

    // Restore or auto-select an authorized patient
    const stored = sessionStorage.getItem('mn-viewing-patient-id')
    const isStoredAuthorized = stored ? patientsList.some((p) => p.id === stored) : false

    if (isStoredAuthorized && stored) {
      setViewingId(stored)
    } else if (patientsList.length > 0) {
      const firstId = patientsList[0].id
      sessionStorage.setItem('mn-viewing-patient-id', firstId)
      setViewingId(firstId)
    } else {
      sessionStorage.removeItem('mn-viewing-patient-id')
      setViewingId(null)
    }

    setLoadedForUserId(user.id)
    setLoadingPatients(false)
  }, [user])

  useEffect(() => {
    if (user) {
      loadLinkedPatients()
    } else {
      sessionStorage.removeItem('mn-viewing-patient-id')
      setLinkedPatients([])
      setViewingId(null)
      setLoadedForUserId(null)
      setLoadingPatients(false)
    }
  }, [user, loadLinkedPatients])

  // Derive viewingPatient from the authorized linkedPatients list
  const viewingPatient = linkedPatients.find((p) => p.id === viewingId) ?? null

  // ── selectPatient: validates authorization before switching ───────────────
  const selectPatient = useCallback((id: string | null) => {
    if (id === null) {
      sessionStorage.removeItem('mn-viewing-patient-id')
      setViewingId(null)
      return
    }
    // Only allow selecting a patient from the authorized list
    const authorized = linkedPatients.some((p) => p.id === id)
    if (!authorized) {
      console.error('PatientContext: attempted to select unauthorized patient', id)
      return
    }
    sessionStorage.setItem('mn-viewing-patient-id', id)
    setViewingId(id)
  }, [linkedPatients])

  // ── refresh: re-fetches the authorized patients list ──────────────────────
  const refresh = useCallback(async () => {
    await loadLinkedPatients()
  }, [loadLinkedPatients])

  // ── Back-compat shims ─────────────────────────────────────────────────────
  const setPatientId = useCallback((id: string | null) => selectPatient(id), [selectPatient])

  return (
    <PatientContext.Provider
      value={{
        linkedPatients,
        linkedPatientsLoading,
        viewingPatient,
        patient: viewingPatient,
        patientId: viewingId,
        selectPatient,
        refresh,
        setPatientId,
      }}
    >
      {children}
    </PatientContext.Provider>
  )
}

export function usePatient() {
  const ctx = useContext(PatientContext)
  if (!ctx) throw new Error('usePatient must be used inside PatientProvider')
  return ctx
}

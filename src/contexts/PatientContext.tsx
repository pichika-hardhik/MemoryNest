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
  const [linkedPatientsLoading, setLinkedPatientsLoading] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [viewingPatient, setViewingPatient] = useState<Patient | null>(null)

  // ── Load the caregiver's authorized patient list ─────────────────────────
  const loadLinkedPatients = useCallback(async () => {
    if (!user) return
    setLinkedPatientsLoading(true)
    const { data } = await supabase
      .from('caregiver_patient_relationships')
      .select('patient_id, patients(*)')
      .eq('caregiver_id', user.id)

    if (data) {
      setLinkedPatients(
        data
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
          }),
      )
    }
    setLinkedPatientsLoading(false)
  }, [user])

  useEffect(() => {
    if (user) loadLinkedPatients()
    else {
      setLinkedPatients([])
      setViewingId(null)
      setViewingPatient(null)
    }
  }, [user, loadLinkedPatients])

  // ── Restore selected patient from sessionStorage on mount ─────────────────
  useEffect(() => {
    if (!user) return
    const stored = sessionStorage.getItem('mn-viewing-patient-id')
    if (stored) setViewingId(stored)
  }, [user])

  // ── Fetch full patient when viewingId changes ─────────────────────────────
  const fetchViewingPatient = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single()
    if (!error && data) {
      setViewingPatient({
        id: data.id,
        name: data.name,
        age: data.age,
        notes: data.notes ?? undefined,
        favouriteFood: data.favourite_food ?? undefined,
        favouriteSong: data.favourite_song ?? undefined,
        favouriteHobby: data.favourite_hobby ?? undefined,
        favouritePlace: data.favourite_place ?? undefined,
        createdAt: data.created_at,
      })
    }
  }, [])

  useEffect(() => {
    if (viewingId) {
      fetchViewingPatient(viewingId)
    } else {
      setViewingPatient(null)
    }
  }, [viewingId, fetchViewingPatient])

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

  // ── refresh: re-fetches the current viewing patient ──────────────────────
  const refresh = useCallback(async () => {
    await loadLinkedPatients()
    if (viewingId) await fetchViewingPatient(viewingId)
  }, [viewingId, loadLinkedPatients, fetchViewingPatient])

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

// ─────────────────────────────────────────────
// MemoryNest — Shared Application Types
// ─────────────────────────────────────────────

export type UserRole = 'patient' | 'caregiver'

export type MoodType = 'happy' | 'calm' | 'sad' | 'confused' | 'anxious'

export type GameType =
  | 'family_match'
  | 'memory_pairs'
  | 'sequence'
  | 'places_objects'
  | 'memory_journey'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type MemoryCategory =
  | 'family'
  | 'childhood'
  | 'school'
  | 'work'
  | 'festivals'
  | 'hobbies'
  | 'places'
  | 'other'

export type CareNoteCategory =
  | 'engagement'
  | 'response_to_activities'
  | 'mood_changes'
  | 'family_interactions'
  | 'activities_enjoyed'

export type ContactType = 'primary' | 'emergency'

export type Language = 'en' | 'te' | 'hi'

export type Theme = 'light' | 'dark'

// ── Auth ──────────────────────────────────────

export interface AuthUser {
  id: string
  email: string
  fullName: string
  role: UserRole
}

// ── Patient ───────────────────────────────────

export interface Patient {
  id: string
  name: string
  age: number
  notes?: string
  favouriteFood?: string
  favouriteSong?: string
  favouriteHobby?: string
  favouritePlace?: string
  createdAt: string
}

// ── Family Member ─────────────────────────────

export interface FamilyMember {
  id: string
  patientId: string
  name: string
  relationship: string
  photoPath?: string
  photoUrl?: string
}

// ── Memory ────────────────────────────────────

export interface Memory {
  id: string
  patientId: string
  title: string
  category: MemoryCategory
  people: string[]
  year?: string
  description?: string
  photoPath?: string
  photoUrl?: string
  createdAt: string
}

// ── Routine ───────────────────────────────────

export interface Routine {
  id: string
  patientId: string
  title: string
  time: string // HH:MM format
  createdAt: string
}

export interface RoutineCompletion {
  id: string
  routineId: string
  patientId: string
  completedAt: string
  completionDate: string
}

// ── Mood ─────────────────────────────────────

export interface MoodEntry {
  id: string
  patientId: string
  mood: MoodType
  createdAt: string
}

// ── Game Session ──────────────────────────────

export interface GameSession {
  id: string
  patientId: string
  gameType: GameType
  difficulty: number // 1=easy, 2=medium, 3=hard
  correctAnswers: number
  incorrectAnswers: number
  createdAt: string
}

// ── Caregiver Note ────────────────────────────

export interface CaregiverNote {
  id: string
  patientId: string
  caregiverId: string
  category: CareNoteCategory
  observation: string
  createdAt: string
}

// ── Care Contact ──────────────────────────────

export interface CareContact {
  id: string
  patientId: string
  contactType: ContactType
  name: string
  phone: string
}

// ── User Preferences ──────────────────────────

export interface UserPreferences {
  id: string
  language: Language
  theme: Theme
}

// ── Caregiver–Patient Relationship ───────────

export interface CaregiverPatientRelationship {
  id: string
  caregiverId: string
  patientId: string
  relationship: string
}

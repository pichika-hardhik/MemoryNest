// ─────────────────────────────────────────────
// MemoryNest — Supabase Database Row Types
// These match the PostgreSQL table schemas exactly.
// ─────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          role: 'patient' | 'caregiver'
          created_at: string
        }
        Insert: {
          id: string
          full_name: string
          role: 'patient' | 'caregiver'
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }

      patients: {
        Row: {
          id: string
          name: string
          age: number
          notes: string | null
          favourite_food: string | null
          favourite_song: string | null
          favourite_hobby: string | null
          favourite_place: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          age: number
          notes?: string | null
          favourite_food?: string | null
          favourite_song?: string | null
          favourite_hobby?: string | null
          favourite_place?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['patients']['Insert']>
      }

      caregiver_patient_relationships: {
        Row: {
          id: string
          caregiver_id: string
          patient_id: string
          relationship: string
        }
        Insert: {
          id?: string
          caregiver_id: string
          patient_id: string
          relationship: string
        }
        Update: Partial<Database['public']['Tables']['caregiver_patient_relationships']['Insert']>
      }

      family_members: {
        Row: {
          id: string
          patient_id: string
          name: string
          relationship: string
          photo_path: string | null
        }
        Insert: {
          id?: string
          patient_id: string
          name: string
          relationship: string
          photo_path?: string | null
        }
        Update: Partial<Database['public']['Tables']['family_members']['Insert']>
      }

      memories: {
        Row: {
          id: string
          patient_id: string
          title: string
          category: string
          people: string[]
          year: string | null
          description: string | null
          photo_path: string | null
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          title: string
          category: string
          people?: string[]
          year?: string | null
          description?: string | null
          photo_path?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['memories']['Insert']>
      }

      routines: {
        Row: {
          id: string
          patient_id: string
          title: string
          time: string
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          title: string
          time: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['routines']['Insert']>
      }

      routine_completions: {
        Row: {
          id: string
          routine_id: string
          patient_id: string
          completed_at: string
          completion_date: string
        }
        Insert: {
          id?: string
          routine_id: string
          patient_id: string
          completed_at?: string
          completion_date: string
        }
        Update: Partial<Database['public']['Tables']['routine_completions']['Insert']>
      }

      moods: {
        Row: {
          id: string
          patient_id: string
          mood: string
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          mood: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['moods']['Insert']>
      }

      game_sessions: {
        Row: {
          id: string
          patient_id: string
          game_type: string
          difficulty: number
          correct_answers: number
          incorrect_answers: number
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          game_type: string
          difficulty: number
          correct_answers: number
          incorrect_answers: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['game_sessions']['Insert']>
      }

      caregiver_notes: {
        Row: {
          id: string
          patient_id: string
          caregiver_id: string
          category: string
          observation: string
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          caregiver_id: string
          category: string
          observation: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['caregiver_notes']['Insert']>
      }

      care_contacts: {
        Row: {
          id: string
          patient_id: string
          contact_type: string
          name: string
          phone: string
        }
        Insert: {
          id?: string
          patient_id: string
          contact_type: string
          name: string
          phone: string
        }
        Update: Partial<Database['public']['Tables']['care_contacts']['Insert']>
      }

      user_preferences: {
        Row: {
          id: string
          language: string
          theme: string
        }
        Insert: {
          id: string
          language?: string
          theme?: string
        }
        Update: Partial<Database['public']['Tables']['user_preferences']['Insert']>
      }

      patient_invitations: {
        Row: {
          id: string
          patient_id: string
          code: string
          created_by: string
          used: boolean
          created_at: string
          expires_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          code: string
          created_by: string
          used?: boolean
          created_at?: string
          expires_at: string
        }
        Update: Partial<Database['public']['Tables']['patient_invitations']['Insert']>
      }
    }
  }
}

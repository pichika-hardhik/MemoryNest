import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

// Use placeholder values so the app renders even before credentials are set.
// All Supabase calls will fail gracefully at runtime with an error message.
const url = supabaseUrl || 'https://placeholder.supabase.co'
const key = supabaseKey || 'placeholder-key'

export const supabase = createClient<Database>(url, key)

export const isSupabaseConfigured =
  !!supabaseUrl &&
  supabaseUrl !== 'your_project_url' &&
  !!supabaseKey &&
  supabaseKey !== 'your_publishable_key'

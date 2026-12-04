import type { MoodType, Language } from '@/types'

// ── Class name helper (tiny cn utility) ──────
export function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(' ')
}

// ── Date formatting ───────────────────────────

export function formatDate(date: Date | string, language: Language = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const localeMap: Record<Language, string> = {
    en: 'en-IN',
    te: 'te-IN',
    hi: 'hi-IN',
  }
  return d.toLocaleDateString(localeMap[language], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export function formatTimeString(time: string): string {
  // Converts "HH:MM:SS" to "h:MM AM/PM"
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

export function today(): string {
  return new Date().toISOString().split('T')[0]
}

// ── Mood helpers ─────────────────────────────

export const MOOD_EMOJI: Record<MoodType, string> = {
  happy:    '😊',
  calm:     '😌',
  sad:      '😢',
  confused: '😕',
  anxious:  '😰',
}

export const MOOD_COLOR: Record<MoodType, string> = {
  happy:    '#F9B84B',
  calm:     '#81C7B7',
  sad:      '#7BA3D1',
  confused: '#C98FD9',
  anxious:  '#F97C5A',
}

// ── Game helpers ─────────────────────────────

export function difficultyLabel(d: number): 'easy' | 'medium' | 'hard' {
  if (d <= 1) return 'easy'
  if (d <= 2) return 'medium'
  return 'hard'
}

export function difficultyNumber(label: 'easy' | 'medium' | 'hard'): number {
  const map = { easy: 1, medium: 2, hard: 3 }
  return map[label]
}

export function accuracy(correct: number, total: number): number {
  if (total === 0) return 0
  return Math.round((correct / total) * 100)
}

// ── Storage helpers ───────────────────────────

export function storagePath(patientId: string, bucket: 'family' | 'memories', filename: string) {
  return `${patientId}/${bucket}/${filename}`
}

export function uniqueFilename(original: string): string {
  const ext = original.split('.').pop() ?? 'jpg'
  return `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
}

// ── Invitation code ───────────────────────────

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

// ── Misc ──────────────────────────────────────

export function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max - 1) + '…' : str
}

export function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

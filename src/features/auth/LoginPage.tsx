import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { isSupabaseConfigured } from '@/lib/supabase'

export default function LoginPage() {
  const { loginWithEmail, user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  // Once the auth context has a user, redirect away from login
  useEffect(() => {
    if (user) navigate('/', { replace: true })
  }, [user, navigate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await loginWithEmail(email, password)
      // Don't navigate here — wait for the useEffect above to fire
      // once AuthContext has loaded the profile and set user
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
      setLoading(false)
    }
    // Note: don't setLoading(false) on success — keep spinner until redirect
  }

  return (
    <div className="min-h-dvh bg-[var(--mn-bg)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-4 select-none">🪺</div>
          <h1 className="text-3xl font-bold text-[var(--mn-text)]">{t('app.name')}</h1>
          <p className="text-[var(--mn-text-muted)] mt-2">{t('app.tagline')}</p>
        </div>

        {/* Card */}
        <div className="bg-[var(--mn-surface)] rounded-[var(--mn-radius-xl)] border border-[var(--mn-border)] p-8 shadow-[var(--mn-shadow)]">
          <h2 className="text-xl font-semibold text-[var(--mn-text)] mb-6">
            {t('auth.caregiverSignIn')}
          </h2>

          {/* Config warning */}
          {!isSupabaseConfigured && (
            <div className="mb-5 flex gap-3 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-warning-bg)] border border-[var(--mn-border)] text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-[var(--mn-warning)]" />
              <div className="text-[var(--mn-text)]">
                <p className="font-semibold">{t('auth.notConfiguredTitle')}</p>
                <p className="mt-0.5 text-[var(--mn-text-muted)]">
                  {t('auth.notConfiguredBody')}
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t('auth.email')}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              leftAdornment={<Mail size={16} />}
            />
            <Input
              label={t('auth.password')}
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              leftAdornment={<Lock size={16} />}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="text-[var(--mn-text-muted)] hover:text-[var(--mn-text)]"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />
            <Button type="submit" fullWidth size="lg" loading={loading}>
              {loading ? t('auth.loggingIn') : t('auth.loginCta')}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--mn-text-muted)]">
            {t('auth.switchToRegister')}{' '}
            <Link to="/register" className="text-[var(--mn-accent)] font-medium hover:underline">
              {t('auth.register')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

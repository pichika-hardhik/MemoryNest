import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'

export default function RegisterPage() {
  const { registerCaregiver } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [confirmationSent, setConfirmationSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await registerCaregiver({ email, password, fullName })
      navigate('/')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('common.error')
      // Treat "check your email" as a success info state, not a red error
      if (msg.toLowerCase().includes('confirmation') || msg.toLowerCase().includes('check your email')) {
        setConfirmationSent(true)
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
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
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-[var(--mn-text)]">
              {t('auth.createCaregiverAccount')}
            </h2>
            <p className="mt-1 text-sm text-[var(--mn-text-muted)]">
              {t('auth.caregiverAccountHint')}
            </p>
          </div>

          {confirmationSent && (
            <div className="mb-5 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-success-bg)] text-[var(--mn-success)] text-sm">
              <strong>Account created!</strong> Please check your email and click the confirmation link to continue.
            </div>
          )}

          {error && (
            <div className="mb-5 px-4 py-3 rounded-[var(--mn-radius)] bg-[var(--mn-error-bg)] text-[var(--mn-error)] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t('auth.fullName')}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              autoComplete="name"
              leftAdornment={<User size={16} />}
            />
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
              minLength={8}
              autoComplete="new-password"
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
              {loading ? t('auth.registering') : t('auth.registerCta')}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--mn-text-muted)]">
            {t('auth.switchToLogin')}{' '}
            <Link to="/login" className="text-[var(--mn-accent)] font-medium hover:underline">
              {t('auth.login')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

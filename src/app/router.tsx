import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { PageLoader } from '@/components/common/Loading'
import { AppLayout } from '@/components/layout/AppLayout'
import { PatientTopBar, PatientBottomNav } from '@/components/layout/PatientNav'
import { CaregiverSidebar, CaregiverBottomNav } from '@/components/layout/CaregiverNav'
import { useAuth } from '@/contexts/AuthContext'
import { usePatient } from '@/contexts/PatientContext'

// ── Lazy page imports ─────────────────────────

// Auth
const LoginPage       = lazy(() => import('@/features/auth/LoginPage'))
const RegisterPage    = lazy(() => import('@/features/auth/RegisterPage'))
const OnboardingPage  = lazy(() => import('@/features/auth/OnboardingPage'))

// Patient
const PatientHome     = lazy(() => import('@/features/home/PatientHome'))
const GamesHub        = lazy(() => import('@/features/games/GamesHub'))
const FamilyMatch     = lazy(() => import('@/features/games/FamilyMatch'))
const MemoryPairs     = lazy(() => import('@/features/games/MemoryPairs'))
const SequenceGame    = lazy(() => import('@/features/games/SequenceGame'))
const PlacesObjects   = lazy(() => import('@/features/games/PlacesObjects'))
const MemoryJourney   = lazy(() => import('@/features/games/MemoryJourney'))
const PatientRoutine  = lazy(() => import('@/features/routine/PatientRoutine'))
const PatientLibrary  = lazy(() => import('@/features/memory-library/PatientLibrary'))
const MemoryTree      = lazy(() => import('@/features/memory-tree/MemoryTree'))
const Companion       = lazy(() => import('@/features/companion/Companion'))
const CareSafety      = lazy(() => import('@/features/care/CareSafety'))

// Caregiver
const Dashboard         = lazy(() => import('@/features/dashboard/Dashboard'))
const PatientProfile    = lazy(() => import('@/features/settings/PatientProfile'))
const FamilyManager     = lazy(() => import('@/features/family/FamilyManager'))
const MemoryLibrary     = lazy(() => import('@/features/memory-library/MemoryLibrary'))
const Analytics         = lazy(() => import('@/features/analytics/Analytics'))
const CaregiverRoutine  = lazy(() => import('@/features/routine/CaregiverRoutine'))
const CaregiverNotes    = lazy(() => import('@/features/caregiver-notes/CaregiverNotes'))
const Settings          = lazy(() => import('@/features/settings/Settings'))

// ── Route guards ──────────────────────────────

/** Redirect to /login if not authenticated. */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

/**
 * All authenticated users are caregivers.
 * Guards /caregiver/* routes — just requires being signed in.
 */
function RequireCaregiver({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to="/login" replace />
  // If a legacy patient-role account somehow exists, redirect gracefully
  if (user.role === 'patient') return <Navigate to="/login" replace />
  return <>{children}</>
}

/**
 * Guards /patient/* routes.
 * The signed-in caregiver must have an active patient selection.
 * Without one, redirect to the caregiver dashboard so they can pick a patient.
 */
function RequireViewingPatient({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const { linkedPatients, viewingPatient, linkedPatientsLoading } = usePatient()

  if (authLoading || linkedPatientsLoading) return <PageLoader />
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'patient') return <Navigate to="/login" replace />
  if (linkedPatients.length === 0) return <Navigate to="/onboarding" replace />
  if (!viewingPatient) return <Navigate to="/caregiver/dashboard" replace />
  return <>{children}</>
}

// ── Layout wrappers ───────────────────────────

function PatientLayout() {
  return (
    <RequireViewingPatient>
      <AppLayout
        topBar={<PatientTopBar />}
        bottomNav={<PatientBottomNav />}
        className="patient-view"
      >
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </AppLayout>
    </RequireViewingPatient>
  )
}

function CaregiverLayout() {
  return (
    <RequireCaregiver>
      <AppLayout
        sidebar={<CaregiverSidebar />}
        bottomNav={<CaregiverBottomNav />}
      >
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </AppLayout>
    </RequireCaregiver>
  )
}

// ── Root redirect ─────────────────────────────

function RootRedirect() {
  const { user, loading } = useAuth()
  const { linkedPatients, linkedPatientsLoading } = usePatient()

  if (loading || linkedPatientsLoading) return <PageLoader />
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'patient') return <Navigate to="/login" replace />

  // First-time caregiver with no patients yet → onboarding
  if (linkedPatients.length === 0) return <Navigate to="/onboarding" replace />

  return <Navigate to="/patient/home" replace />
}

// ── Router definition ─────────────────────────

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/login',
    element: (
      <Suspense fallback={<PageLoader />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/register',
    element: (
      <Suspense fallback={<PageLoader />}>
        <RegisterPage />
      </Suspense>
    ),
  },
  {
    path: '/onboarding',
    element: (
      <RequireAuth>
        <Suspense fallback={<PageLoader />}>
          <OnboardingPage />
        </Suspense>
      </RequireAuth>
    ),
  },

  // ── Patient view routes (caregiver viewing a patient) ──────────────────
  {
    path: '/patient',
    element: <PatientLayout />,
    children: [
      { index: true, element: <Navigate to="/patient/home" replace /> },
      { path: 'home',                     element: <PatientHome /> },
      { path: 'games',                    element: <GamesHub /> },
      { path: 'games/family-match',       element: <FamilyMatch /> },
      { path: 'games/memory-pairs',       element: <MemoryPairs /> },
      { path: 'games/sequence',           element: <SequenceGame /> },
      { path: 'games/places-objects',     element: <PlacesObjects /> },
      { path: 'games/memory-journey',     element: <MemoryJourney /> },
      { path: 'routine',                  element: <PatientRoutine /> },
      { path: 'library',                  element: <PatientLibrary /> },
      { path: 'tree',                     element: <MemoryTree /> },
      { path: 'companion',                element: <Companion /> },
      { path: 'care',                     element: <CareSafety /> },
    ],
  },

  // ── Caregiver routes ──────────────────────────────────────────────────
  {
    path: '/caregiver',
    element: <CaregiverLayout />,
    children: [
      { index: true, element: <Navigate to="/caregiver/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'profile',   element: <PatientProfile /> },
      { path: 'family',    element: <FamilyManager /> },
      { path: 'library',   element: <MemoryLibrary /> },
      { path: 'analytics', element: <Analytics /> },
      { path: 'routine',   element: <CaregiverRoutine /> },
      { path: 'notes',     element: <CaregiverNotes /> },
      { path: 'settings',  element: <Settings /> },
    ],
  },
])

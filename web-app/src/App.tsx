import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './store/AuthContext'
import { ToastProvider } from './store/ToastContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { UserLayout } from './layouts/UserLayout'
import { AdminLayout } from './layouts/AdminLayout'
import { CardSkeleton } from './components/ui/Skeleton'

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
)
const RoleSelectionPage = lazy(() =>
  import('./pages/RoleSelectionPage').then((m) => ({ default: m.RoleSelectionPage }))
)
const UserLoginPage = lazy(() =>
  import('./pages/UserLoginPage').then((m) => ({ default: m.UserLoginPage }))
)
const UserSignupPage = lazy(() =>
  import('./pages/UserSignupPage').then((m) => ({ default: m.UserSignupPage }))
)
const UserForgotPasswordPage = lazy(() =>
  import('./pages/UserForgotPasswordPage').then((m) => ({ default: m.UserForgotPasswordPage }))
)
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
)
const AdminForgotPasswordPage = lazy(() =>
  import('./pages/AdminForgotPasswordPage').then((m) => ({ default: m.AdminForgotPasswordPage }))
)
const SubscriptionPage = lazy(() =>
  import('./pages/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage }))
)
const UserDashboardPage = lazy(() =>
  import('./pages/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage }))
)
const BookSlotPage = lazy(() =>
  import('./pages/BookSlotPage').then((m) => ({ default: m.BookSlotPage }))
)
const MyBookingsPage = lazy(() =>
  import('./pages/MyBookingsPage').then((m) => ({ default: m.MyBookingsPage }))
)
const PracticeTestsPage = lazy(() =>
  import('./pages/PracticeTestsPage').then((m) => ({ default: m.PracticeTestsPage }))
)
const ReviewerPage = lazy(() =>
  import('./pages/ReviewerPage').then((m) => ({ default: m.ReviewerPage }))
)
const QuizPage = lazy(() => import('./pages/QuizPage').then((m) => ({ default: m.QuizPage })))
const AiResultPage = lazy(() =>
  import('./pages/AiResultPage').then((m) => ({ default: m.AiResultPage }))
)
const FlashcardsPage = lazy(() =>
  import('./pages/FlashcardsPage').then((m) => ({ default: m.FlashcardsPage }))
)
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
)
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
)

function PageFallback() {
  return (
    <div className="mx-auto max-w-4xl p-6">
      <CardSkeleton rows={4} />
    </div>
  )
}

function UserProtected({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRole="user">
      <UserLayout>{children}</UserLayout>
    </ProtectedRoute>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/role" element={<RoleSelectionPage />} />
              <Route path="/login" element={<UserLoginPage />} />
              <Route path="/signup" element={<UserSignupPage />} />
              <Route path="/forgot-password" element={<UserForgotPasswordPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />

              {/* User Post-Login Subscription Screen */}
              <Route
                path="/subscription"
                element={
                  <ProtectedRoute allowedRole="user">
                    <SubscriptionPage />
                  </ProtectedRoute>
                }
              />

              {/* User Portal Routes */}
              <Route
                path="/dashboard"
                element={
                  <UserProtected>
                    <UserDashboardPage />
                  </UserProtected>
                }
              />
              <Route
                path="/book-slot"
                element={
                  <UserProtected>
                    <BookSlotPage />
                  </UserProtected>
                }
              />
              <Route
                path="/bookings"
                element={
                  <UserProtected>
                    <MyBookingsPage />
                  </UserProtected>
                }
              />
              <Route
                path="/tests"
                element={
                  <UserProtected>
                    <PracticeTestsPage />
                  </UserProtected>
                }
              />
              <Route
                path="/tests/:testId/review"
                element={
                  <UserProtected>
                    <ReviewerPage />
                  </UserProtected>
                }
              />
              <Route
                path="/tests/:testId/take"
                element={
                  <UserProtected>
                    <QuizPage />
                  </UserProtected>
                }
              />
              <Route
                path="/ai-result"
                element={
                  <UserProtected>
                    <AiResultPage />
                  </UserProtected>
                }
              />
              <Route
                path="/flashcards"
                element={
                  <UserProtected>
                    <FlashcardsPage />
                  </UserProtected>
                }
              />
              <Route
                path="/profile"
                element={
                  <UserProtected>
                    <ProfilePage />
                  </UserProtected>
                }
              />

              {/* Admin Portal Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminLayout>
                      <AdminDashboardPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

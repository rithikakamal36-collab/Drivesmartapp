import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { AdminSession, AuthSession, UserSession } from '../types'

const SESSION_KEY = 'drivesmart_session'
const TEST_SCORES_KEY = 'drivesmart_test_scores'
const REVIEWED_KEY = 'drivesmart_reviewed_tests'

interface StoredTestScores {
  traffic_rules_score?: number
  road_rules_score?: number
}

interface AuthContextValue {
  session: AuthSession | null
  isAuthenticated: boolean
  isAdmin: boolean
  isUser: boolean
  loginUser: (user: Omit<UserSession, 'role'>) => void
  loginAdmin: (admin: Omit<AdminSession, 'role'>) => void
  updateSessionName: (name: string) => void
  logout: () => void
  getReviewedTests: () => Record<number, boolean>
  markTestReviewed: (testId: number) => void
  getTestScores: () => StoredTestScores
  saveLocalTestScore: (testId: number, score: number) => StoredTestScores
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function readSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthSession
    if (parsed && (parsed.role === 'user' || parsed.role === 'admin') && parsed.email) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readSession)

  const loginUser = useCallback((user: Omit<UserSession, 'role'>) => {
    const next: UserSession = { ...user, role: 'user' }
    localStorage.setItem(SESSION_KEY, JSON.stringify(next))
    setSession(next)
  }, [])

  const loginAdmin = useCallback((admin: Omit<AdminSession, 'role'>) => {
    const next: AdminSession = { ...admin, role: 'admin' }
    localStorage.setItem(SESSION_KEY, JSON.stringify(next))
    setSession(next)
  }, [])

  const updateSessionName = useCallback((name: string) => {
    setSession((prev) => {
      if (!prev) return prev
      const next = { ...prev, name }
      localStorage.setItem(SESSION_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(TEST_SCORES_KEY)
    localStorage.removeItem(REVIEWED_KEY)
    setSession(null)
  }, [])

  const getReviewedTests = useCallback((): Record<number, boolean> => {
    try {
      const raw = localStorage.getItem(REVIEWED_KEY)
      return raw ? (JSON.parse(raw) as Record<number, boolean>) : {}
    } catch {
      return {}
    }
  }, [])

  const markTestReviewed = useCallback(
    (testId: number) => {
      const current = getReviewedTests()
      current[testId] = true
      localStorage.setItem(REVIEWED_KEY, JSON.stringify(current))
    },
    [getReviewedTests]
  )

  const getTestScores = useCallback((): StoredTestScores => {
    try {
      const raw = localStorage.getItem(TEST_SCORES_KEY)
      return raw ? (JSON.parse(raw) as StoredTestScores) : {}
    } catch {
      return {}
    }
  }, [])

  const saveLocalTestScore = useCallback(
    (testId: number, score: number): StoredTestScores => {
      const current = getTestScores()
      if (testId === 1) current.traffic_rules_score = score
      if (testId === 2) current.road_rules_score = score
      localStorage.setItem(TEST_SCORES_KEY, JSON.stringify(current))
      return current
    },
    [getTestScores]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isAdmin: session?.role === 'admin',
      isUser: session?.role === 'user',
      loginUser,
      loginAdmin,
      updateSessionName,
      logout,
      getReviewedTests,
      markTestReviewed,
      getTestScores,
      saveLocalTestScore,
    }),
    [
      session,
      loginUser,
      loginAdmin,
      updateSessionName,
      logout,
      getReviewedTests,
      markTestReviewed,
      getTestScores,
      saveLocalTestScore,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

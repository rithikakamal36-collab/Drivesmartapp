import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../store/AuthContext'
import type { UserRole } from '../types'

interface ProtectedRouteProps {
  allowedRole: UserRole
  children: React.ReactNode
}

export function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { session } = useAuth()

  if (!session) {
    return <Navigate to={allowedRole === 'admin' ? '/admin/login' : '/login'} replace />
  }

  if (session.role !== allowedRole) {
    return <Navigate to={session.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />
  }

  return <>{children}</>
}

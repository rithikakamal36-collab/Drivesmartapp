import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { authService } from '../services/authService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import { useToast } from '../store/ToastContext'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const { loginAdmin } = useAuth()
  const { showToast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError('Please enter both email and password')
      return
    }

    setLoading(true)
    try {
      const res = await authService.adminLogin(trimmedEmail, password)
      if (res.success && res.admin) {
        loginAdmin({
          id: res.admin.id,
          name: res.admin.name,
          email: res.admin.email,
          adminRole: res.admin.role || 'Admin',
        })
        showToast('Admin login successful', 'success')
        navigate('/admin/dashboard', { replace: true })
      } else {
        setError(res.message || 'Invalid credentials')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in as admin'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF5EC] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/role"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#FF6A00] mb-5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Role Selection
        </Link>

        <Card className="p-7 shadow-lg">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-[#FF6A00] mb-3">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
            <p className="mt-1 text-sm text-slate-500">
              Sign in to manage bookings and registered learners
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <Input
              label="Admin Email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />

            <Input
              label="Password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              showPasswordToggle
              autoComplete="current-password"
            />

            <div className="flex justify-end">
              <Link
                to="/admin/forgot-password"
                className="text-xs font-semibold text-[#FF6A00] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In to Admin Dashboard
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}

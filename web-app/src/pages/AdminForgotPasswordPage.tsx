import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, KeyRound } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { authService } from '../services/authService'
import { getErrorMessage } from '../services/apiClient'
import { useToast } from '../store/ToastContext'

export function AdminForgotPasswordPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setError('Admin email is required')
      return
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const res = await authService.adminResetPassword(trimmedEmail, newPassword)
      if (res.success) {
        showToast('Admin password reset successful', 'success')
        navigate('/admin/login', { replace: true })
      } else {
        setError(res.message || 'Failed to reset admin password')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to reset admin password'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF5EC] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#FF6A00] mb-5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Admin Sign In
        </Link>

        <Card className="p-7 shadow-lg">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-[#FF6A00] mb-3">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Password Reset</h1>
            <p className="mt-1 text-sm text-slate-500">
              Reset your administrator account password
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
            />

            <Input
              label="New Password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              showPasswordToggle
            />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Reset Admin Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}

import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Award, Calendar, Edit3, FileCheck2, LogOut, Mail, MapPin, Phone, Shield } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { CardSkeleton } from '../components/ui/Skeleton'
import { profileService } from '../services/profileService'
import { testService } from '../services/testService'
import { bookingService } from '../services/bookingService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import { useToast } from '../store/ToastContext'
import { getInitials } from '../utils/formatters'
import type { UserProfile } from '../types'

export function ProfilePage() {
  const { session, updateSessionName, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [testsCompleted, setTestsCompleted] = useState(0)
  const [upcomingSlots, setUpcomingSlots] = useState(0)
  const [avgScore, setAvgScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editOpen, setEditOpen] = useState(false)
  const [formName, setFormName] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formLicense, setFormLicense] = useState('')
  const [formLocation, setFormLocation] = useState('')
  const [saving, setSaving] = useState(false)

  const loadProfile = useCallback(async () => {
    if (!session?.email) return
    setLoading(true)
    setError('')
    try {
      const [profRes, statsRes, bookRes] = await Promise.all([
        profileService.getProfile(session.email, session.id),
        testService.getUserTestStats(session.email),
        bookingService.getUserBookings(session.email, 'upcoming'),
      ])

      if (profRes.success && profRes.profile) {
        setProfile(profRes.profile)
      } else {
        setError(profRes.message || 'Failed to load profile')
      }

      if (statsRes.success) {
        setTestsCompleted(statsRes.completed)
        setAvgScore(statsRes.average_score)
      }
      if (bookRes.success) {
        setUpcomingSlots(bookRes.count ?? (bookRes.bookings?.length || 0))
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load profile'))
    } finally {
      setLoading(false)
    }
  }, [session?.email, session?.id])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const openEditModal = () => {
    setFormName(profile?.name || session?.name || '')
    setFormPhone(profile?.phone || '')
    setFormLicense(profile?.license_no || '')
    setFormLocation(profile?.location || '')
    setEditOpen(true)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session?.email) return
    if (!formName.trim()) {
      showToast('Full name is required', 'error')
      return
    }

    setSaving(true)
    try {
      const res = await profileService.updateProfile({
        user_id: session.id,
        email: session.email,
        name: formName.trim(),
        phone: formPhone.trim(),
        license_no: formLicense.trim(),
        location: formLocation.trim(),
      })

      if (res.success) {
        showToast('Profile updated successfully', 'success')
        updateSessionName(formName.trim())
        setEditOpen(false)
        loadProfile()
      } else {
        showToast(res.message || 'No changes made', 'info')
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update profile'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    showToast('Logged out', 'info')
    navigate('/login', { replace: true })
  }

  const displayName = profile?.name || session?.name || 'Learner'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500">Manage your account and track learning progress</p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <CardSkeleton rows={5} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Identity + Actions */}
          <Card className="p-6 flex flex-col items-center text-center space-y-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#FF9A3C] to-[#FF6A00] text-2xl font-bold text-white shadow-md">
              {getInitials(displayName)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{displayName}</h2>
              <span className="mt-1 inline-flex items-center rounded-full bg-orange-50 px-3 py-0.5 text-xs font-semibold text-[#FF6A00] border border-orange-200">
                Learner Driver
              </span>
            </div>

            <div className="w-full pt-2 space-y-2.5">
              <Button className="w-full" onClick={openEditModal}>
                <Edit3 className="h-4 w-4" />
                Edit Profile
              </Button>
              <Button variant="danger" className="w-full" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </Card>

          {/* Personal Info + Progress */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-orange-50/40 p-3.5">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#FF8C3A]" />
                    Email
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {profile?.email || session?.email}
                  </p>
                </div>

                <div className="rounded-xl bg-orange-50/40 p-3.5">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#FF8C3A]" />
                    Phone
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">{profile?.phone || 'Not set'}</p>
                </div>

                <div className="rounded-xl bg-orange-50/40 p-3.5">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-[#FF8C3A]" />
                    License ID
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {profile?.license_no || 'Not set'}
                  </p>
                </div>

                <div className="rounded-xl bg-orange-50/40 p-3.5">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#FF8C3A]" />
                    State / Location
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {profile?.location || 'Not set'}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 mb-4">Your Progress</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl bg-orange-50/60 p-4 text-center">
                  <FileCheck2 className="h-5 w-5 text-[#FF8C3A] mx-auto mb-1" />
                  <p className="text-xl font-bold text-slate-900">{testsCompleted}</p>
                  <p className="text-xs text-slate-500">Tests</p>
                </div>
                <div className="rounded-xl bg-blue-50/60 p-4 text-center">
                  <Calendar className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                  <p className="text-xl font-bold text-slate-900">{upcomingSlots}</p>
                  <p className="text-xs text-slate-500">Upcoming Slots</p>
                </div>
                <div className="rounded-xl bg-emerald-50/60 p-4 text-center">
                  <Award className="h-5 w-5 text-emerald-600 mx-auto mb-1" />
                  <p className="text-xl font-bold text-slate-900">{avgScore}%</p>
                  <p className="text-xs text-slate-500">Avg Score</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      <Modal open={editOpen} title="Edit Profile" onClose={() => setEditOpen(false)}>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Full Name"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="Your full name"
          />
          <Input
            label="Phone"
            value={formPhone}
            onChange={(e) => setFormPhone(e.target.value)}
            placeholder="Phone number"
          />
          <Input
            label="License ID"
            value={formLicense}
            onChange={(e) => setFormLicense(e.target.value)}
            placeholder="e.g. TN123456780"
          />
          <Input
            label="State / Location"
            value={formLocation}
            onChange={(e) => setFormLocation(e.target.value)}
            placeholder="e.g. Tamil Nadu"
          />

          <div className="pt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

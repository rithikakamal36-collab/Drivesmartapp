import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Award,
  Calendar,
  CalendarPlus,
  Car,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  Layers,
  RefreshCw,
  User,
} from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { CardSkeleton } from '../components/ui/Skeleton'
import { StatusBadge } from '../components/ui/StatusBadge'
import { bookingService } from '../services/bookingService'
import { testService } from '../services/testService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import { formatDisplayDate } from '../utils/formatters'
import type { MyBooking, TestStatsResponse } from '../types'

export function UserDashboardPage() {
  const { session } = useAuth()
  const navigate = useNavigate()

  const [upcoming, setUpcoming] = useState<MyBooking | null>(null)
  const [upcomingCount, setUpcomingCount] = useState<number>(0)
  const [stats, setStats] = useState<TestStatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!session?.email) return
    setLoading(true)
    setError('')
    try {
      const [bookingsRes, statsRes] = await Promise.all([
        bookingService.getUserBookings(session.email, 'upcoming'),
        testService.getUserTestStats(session.email),
      ])
      if (bookingsRes.success && bookingsRes.bookings) {
        setUpcoming(bookingsRes.bookings[0] ?? null)
        setUpcomingCount(bookingsRes.count ?? bookingsRes.bookings.length)
      } else {
        setUpcoming(null)
        setUpcomingCount(0)
      }
      if (statsRes.success) {
        setStats(statsRes)
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard'))
    } finally {
      setLoading(false)
    }
  }, [session?.email])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const quickActions = [
    {
      title: 'Book Slot',
      subtitle: 'Schedule your next lesson',
      icon: CalendarPlus,
      iconBg: 'bg-orange-50 text-[#FF8C3A]',
      to: '/book-slot',
    },
    {
      title: 'Practice Tests',
      subtitle: 'Prepare for your exam',
      icon: FileCheck2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      to: '/tests',
    },
    {
      title: 'My Bookings',
      subtitle: 'View your schedule',
      icon: ClipboardList,
      iconBg: 'bg-orange-50 text-[#FF8C3A]',
      to: '/bookings',
    },
    {
      title: 'Profile',
      subtitle: 'Manage your account',
      icon: User,
      iconBg: 'bg-blue-50 text-blue-600',
      to: '/profile',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Orange Hero Header */}
      <div className="rounded-3xl bg-gradient-to-r from-[#FF9A3C] to-[#FF6A00] p-6 sm:p-8 text-white shadow-md">
        <p className="text-sm font-medium text-orange-100">Hi, {session?.name}</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">Welcome Back!</h1>
        <p className="mt-1.5 text-sm text-orange-50 max-w-xl">
          Track your upcoming driving sessions, practice road rules, and monitor your exam readiness.
        </p>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={loadDashboard}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Upcoming Session + Real Stats */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <CardSkeleton rows={4} />
          </div>
          <CardSkeleton rows={4} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Upcoming Session Card */}
          <Card
            className="lg:col-span-2 p-6 flex flex-col justify-between"
            onClick={() => navigate(upcoming ? '/bookings' : '/book-slot')}
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900">
                  {upcoming ? 'Upcoming Session' : 'No Upcoming Sessions'}
                </h2>
                <StatusBadge status={upcoming ? upcoming.status : 'Inactive'} />
              </div>

              {upcoming ? (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-[#FF8C3A]" />
                    <span className="font-medium">{formatDisplayDate(upcoming.booking_date)}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-[#FF8C3A]" />
                    <span>{upcoming.booking_time}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <User className="h-4 w-4 text-[#FF8C3A]" />
                    <span>{upcoming.instructor}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Car className="h-4 w-4 text-[#FF8C3A]" />
                    <span>{upcoming.vehicle}</span>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  You have no upcoming driving lessons scheduled. Click here to book your next slot.
                </p>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#FF6A00]">
              <span>
                {upcoming
                  ? `${upcomingCount} upcoming ${upcomingCount === 1 ? 'session' : 'sessions'} scheduled`
                  : 'Ready to drive?'}
              </span>
              <span>{upcoming ? 'Manage bookings →' : 'Book a slot →'}</span>
            </div>
          </Card>

          {/* Live Test Stats Card */}
          <Card className="p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Your Progress</h2>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-orange-50/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-[#FF8C3A]" />
                    <span>Tests Completed</span>
                  </div>
                  <span className="text-base font-bold text-slate-900">
                    {stats ? stats.completed : 0}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Award className="h-4 w-4 text-emerald-600" />
                    <span>Average Score</span>
                  </div>
                  <span className="text-base font-bold text-slate-900">
                    {stats ? `${stats.average_score}%` : '0%'}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-blue-50/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Layers className="h-4 w-4 text-blue-600" />
                    <span>This Week</span>
                  </div>
                  <span className="text-base font-bold text-slate-900">
                    {stats ? stats.this_week : 0}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* 2x2 Quick Actions */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Card
                key={action.title}
                onClick={() => navigate(action.to)}
                className="p-5 flex flex-col items-center text-center"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${action.iconBg}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{action.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{action.subtitle}</p>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}

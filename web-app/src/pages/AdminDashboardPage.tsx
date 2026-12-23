import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarCheck, Phone, RefreshCw, Search, Users, XCircle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { CardSkeleton } from '../components/ui/Skeleton'
import { StatusBadge } from '../components/ui/StatusBadge'
import { EmptyState } from '../components/ui/EmptyState'
import { bookingService } from '../services/bookingService'
import { getErrorMessage } from '../services/apiClient'
import { useDebounce } from '../hooks/useDebounce'
import { formatDisplayDate } from '../utils/formatters'
import type { AdminBooking, AdminUser } from '../types'

type AdminTab = 'bookings' | 'users'
type StatusFilter = 'all' | 'upcoming' | 'completed' | 'cancelled'

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings')
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 200)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [bookingsRes, usersRes] = await Promise.all([
        bookingService.getAdminBookings(),
        bookingService.getAdminUsers(),
      ])
      if (bookingsRes.success) setBookings(bookingsRes.bookings || [])
      if (usersRes.success) setUsers(usersRes.users || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin data'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const upcomingCount = useMemo(
    () => bookings.filter((b) => b.status === 'upcoming').length,
    [bookings]
  )
  const cancelledCount = useMemo(
    () => bookings.filter((b) => b.status === 'cancelled').length,
    [bookings]
  )

  const filteredBookings = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter
      const matchesSearch =
        !q ||
        b.user_name.toLowerCase().includes(q) ||
        (b.phone || '').toLowerCase().includes(q) ||
        b.booking_date.includes(q)
      return matchesStatus && matchesSearch
    })
  }, [bookings, debouncedSearch, statusFilter])

  const filteredUsers = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return users.filter(
      (u) =>
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
    )
  }, [users, debouncedSearch])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">
            Monitor booked driving slots and registered learners in real time.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} loading={loading}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#FF8C3A]">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Upcoming Slots
            </p>
            <p className="text-2xl font-bold text-slate-900">{upcomingCount}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Registered Users
            </p>
            <p className="text-2xl font-bold text-slate-900">{users.length}</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <XCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Cancelled Bookings
            </p>
            <p className="text-2xl font-bold text-slate-900">{cancelledCount}</p>
          </div>
        </Card>
      </div>

      {/* Tabs & Search */}
      <Card className="p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="inline-flex rounded-xl bg-orange-50 p-1 w-fit">
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-[#FF8C3A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Booked Slots ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-[#FF8C3A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              User List ({users.length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {activeTab === 'bookings' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                aria-label="Filter bookings by status"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#FF8C3A] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            )}

            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeTab === 'bookings' ? 'Search learner or date...' : 'Search name or email...'
                }
                className="w-full sm:w-64 rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-[#FF8C3A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="pt-5">
            <CardSkeleton rows={5} />
          </div>
        ) : activeTab === 'bookings' ? (
          filteredBookings.length === 0 ? (
            <div className="pt-6">
              <EmptyState
                icon={<CalendarCheck className="h-6 w-6" />}
                title="No booked slots found"
                description="Try adjusting your search query or status filter."
              />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
                    <th className="py-3 px-3">ID</th>
                    <th className="py-3 px-3">Learner</th>
                    <th className="py-3 px-3">Phone</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Time</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-orange-50/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-xs text-slate-500">#{b.id}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900">{b.user_name}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {b.phone ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {b.phone}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-700">{formatDisplayDate(b.booking_date)}</td>
                      <td className="py-3 px-3 text-slate-700">{b.booking_time}</td>
                      <td className="py-3 px-3">
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredUsers.length === 0 ? (
          <div className="pt-6">
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No users found"
              description="Try adjusting your search query."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3 px-3">ID</th>
                  <th className="py-3 px-3">Name</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Phone</th>
                  <th className="py-3 px-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-orange-50/40 transition-colors">
                    <td className="py-3 px-3 font-mono text-xs text-slate-500">#{u.id}</td>
                    <td className="py-3 px-3 font-semibold text-slate-900">{u.name}</td>
                    <td className="py-3 px-3 text-slate-600">{u.email}</td>
                    <td className="py-3 px-3 text-slate-600">{u.phone || '—'}</td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#FF6A00]">
                        {u.role || 'Student'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

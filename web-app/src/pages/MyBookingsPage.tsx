import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Car, ClipboardList, Clock, User } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { CardSkeleton } from '../components/ui/Skeleton'
import { StatusBadge } from '../components/ui/StatusBadge'
import { EmptyState } from '../components/ui/EmptyState'
import { bookingService } from '../services/bookingService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import { useToast } from '../store/ToastContext'
import { TIME_SLOTS } from '../utils/constants'
import { formatDisplayDate, getTodayIso, isSlotPastForDate } from '../utils/formatters'
import type { BookingStatus, MyBooking } from '../types'

const TABS: { key: BookingStatus; label: string }[] = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export function MyBookingsPage() {
  const { session } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<BookingStatus>('upcoming')
  const [bookings, setBookings] = useState<MyBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [cancelTarget, setCancelTarget] = useState<MyBooking | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const [rescheduleTarget, setRescheduleTarget] = useState<MyBooking | null>(null)
  const [newDate, setNewDate] = useState(getTodayIso())
  const [newTime, setNewTime] = useState('')
  const [rescheduling, setRescheduling] = useState(false)

  const fetchBookings = useCallback(async () => {
    if (!session?.email) return
    setLoading(true)
    setError('')
    try {
      const res = await bookingService.getUserBookings(session.email, activeTab)
      if (res.success) {
        setBookings(res.bookings || [])
      } else {
        setError(res.message || 'Failed to load bookings')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load bookings'))
    } finally {
      setLoading(false)
    }
  }, [session?.email, activeTab])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const handleConfirmCancel = async () => {
    if (!cancelTarget || !session?.email) return
    setCancelling(true)
    try {
      const res = await bookingService.cancelBooking(Number(cancelTarget.id), session.email)
      if (res.success) {
        showToast(res.message || 'Booking cancelled', 'success')
        setCancelTarget(null)
        fetchBookings()
      } else {
        showToast(res.message || 'Failed to cancel booking', 'error')
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to cancel booking'), 'error')
    } finally {
      setCancelling(false)
    }
  }

  const openReschedule = (booking: MyBooking) => {
    const today = getTodayIso()
    const initialDate = booking.booking_date >= today ? booking.booking_date : today
    setRescheduleTarget(booking)
    setNewDate(initialDate)
    setNewTime(
      isSlotPastForDate(initialDate, booking.booking_time) ? '' : booking.booking_time
    )
  }

  const handleConfirmReschedule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rescheduleTarget || !session?.email) return
    if (!newDate || !newTime) {
      showToast('Please select a valid future date and time slot', 'error')
      return
    }
    if (isSlotPastForDate(newDate, newTime)) {
      showToast('Please select a future time slot', 'error')
      return
    }

    setRescheduling(true)
    try {
      const res = await bookingService.rescheduleBooking({
        booking_id: Number(rescheduleTarget.id),
        email: session.email,
        new_date: newDate,
        new_time: newTime,
        instructor: rescheduleTarget.instructor,
      })
      if (res.success) {
        showToast(res.message || 'Booking rescheduled', 'success')
        setRescheduleTarget(null)
        fetchBookings()
      } else {
        showToast(res.message || 'Failed to reschedule', 'error')
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to reschedule booking'), 'error')
    } finally {
      setRescheduling(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500">Manage your driving sessions</p>
        </div>
        <Button onClick={() => navigate('/book-slot')}>Book New Slot</Button>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-xl bg-white border border-orange-100 p-1 shadow-xs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-[#FF8C3A] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton rows={4} />
          <CardSkeleton rows={4} />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title={`No ${activeTab} bookings`}
          description={
            activeTab === 'upcoming'
              ? 'You have no upcoming driving sessions scheduled.'
              : `No ${activeTab} bookings found for your account.`
          }
          actionLabel={activeTab === 'upcoming' ? 'Book a Slot' : undefined}
          onAction={activeTab === 'upcoming' ? () => navigate('/book-slot') : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <Card key={b.id} className="p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-400">Booking #{b.id}</span>
                  <StatusBadge status={b.status} />
                </div>

                <div className="space-y-2 text-sm text-slate-700">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-[#FF8C3A]" />
                    <span className="font-semibold text-slate-900">
                      {formatDisplayDate(b.booking_date)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-[#FF8C3A]" />
                    <span>{b.booking_time}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <User className="h-4 w-4 text-[#FF8C3A]" />
                    <span>{b.instructor}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Car className="h-4 w-4 text-[#FF8C3A]" />
                    <span>{b.vehicle}</span>
                  </div>
                </div>
              </div>

              {b.status === 'upcoming' && (
                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openReschedule(b)}
                  >
                    Reschedule
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="flex-1"
                    onClick={() => setCancelTarget(b)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        title="Cancel Booking"
        onClose={() => setCancelTarget(null)}
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to cancel your session on{' '}
          <span className="font-semibold text-slate-900">
            {cancelTarget ? formatDisplayDate(cancelTarget.booking_date) : ''}
          </span>{' '}
          at <span className="font-semibold text-slate-900">{cancelTarget?.booking_time}</span>?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setCancelTarget(null)}>
            Keep Booking
          </Button>
          <Button variant="danger" loading={cancelling} onClick={handleConfirmCancel}>
            Yes, Cancel
          </Button>
        </div>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        title="Reschedule Booking"
        onClose={() => setRescheduleTarget(null)}
      >
        <form onSubmit={handleConfirmReschedule} className="space-y-4">
          <p className="text-xs text-slate-500">
            Instructor: <span className="font-semibold text-slate-700">{rescheduleTarget?.instructor}</span>
          </p>

          <div>
            <label htmlFor="reschedule-date" className="block text-sm font-medium text-slate-700 mb-1.5">
              Select New Date
            </label>
            <input
              id="reschedule-date"
              type="date"
              min={getTodayIso()}
              value={newDate}
              onChange={(e) => {
                setNewDate(e.target.value)
                if (newTime && isSlotPastForDate(e.target.value, newTime)) {
                  setNewTime('')
                }
              }}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#FF8C3A] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Select New Time (9:00 AM – 5:00 PM)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {TIME_SLOTS.map((slot) => {
                const disabled = isSlotPastForDate(newDate, slot)
                const active = newTime === slot
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={disabled}
                    onClick={() => setNewTime(slot)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'border-[#FF6A00] bg-[#FF8C3A] text-white'
                        : 'border-orange-200 bg-orange-50/40 text-[#FF6A00]'
                    }`}
                  >
                    {slot}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setRescheduleTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={rescheduling}>
              Confirm Reschedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

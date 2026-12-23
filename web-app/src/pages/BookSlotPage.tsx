import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Car, Clock, Languages, Star, UserCheck } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { bookingService } from '../services/bookingService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import { useToast } from '../store/ToastContext'
import { INSTRUCTORS, TIME_SLOTS, VEHICLE_TYPES } from '../utils/constants'
import { getTodayIso, isSlotPastForDate } from '../utils/formatters'

export function BookSlotPage() {
  const { session } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const todayIso = getTodayIso()
  const [selectedDate, setSelectedDate] = useState(todayIso)
  const [selectedInstructor, setSelectedInstructor] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const instructorInfo = useMemo(
    () => INSTRUCTORS.find((inst) => inst.label === selectedInstructor) ?? null,
    [selectedInstructor]
  )

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate)
    if (selectedTime && isSlotPastForDate(newDate, selectedTime)) {
      setSelectedTime('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedInstructor) {
      showToast('Please choose an instructor', 'error')
      return
    }
    if (!selectedVehicle) {
      showToast('Please choose a vehicle type', 'error')
      return
    }
    if (!selectedTime) {
      showToast('Please select a time slot', 'error')
      return
    }
    if (!session?.name || !session?.email) {
      showToast('User session missing. Please sign in again.', 'error')
      return
    }

    setSubmitting(true)
    try {
      const res = await bookingService.bookSlot({
        name: session.name,
        email: session.email,
        date: selectedDate,
        time: selectedTime,
        instructor: selectedInstructor,
        vehicle: selectedVehicle,
      })

      if (res.success) {
        showToast(
          `Booking confirmed${res.booking_id ? ` (ID #${res.booking_id})` : ''}!`,
          'success'
        )
        navigate('/bookings')
      } else {
        showToast(res.message || 'Booking failed', 'error')
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to confirm booking'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Book Your Slot</h1>
        <p className="text-sm text-slate-500">Schedule your driving session</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Date & Instructor & Vehicle */}
          <Card className="p-6 space-y-5">
            <div>
              <label
                htmlFor="booking-date"
                className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2"
              >
                <Calendar className="h-4 w-4 text-[#FF8C3A]" />
                Select Date
              </label>
              <input
                id="booking-date"
                type="date"
                min={todayIso}
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#FF8C3A] focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="instructor-select"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2"
                >
                  <UserCheck className="h-4 w-4 text-[#FF8C3A]" />
                  Instructor
                </label>
                <select
                  id="instructor-select"
                  value={selectedInstructor}
                  onChange={(e) => setSelectedInstructor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#FF8C3A] focus:outline-none focus:ring-2 focus:ring-orange-200"
                >
                  <option value="">Choose your instructor</option>
                  {INSTRUCTORS.map((inst) => (
                    <option key={inst.id} value={inst.label}>
                      {inst.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="vehicle-select"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2"
                >
                  <Car className="h-4 w-4 text-[#FF8C3A]" />
                  Vehicle Type
                </label>
                <select
                  id="vehicle-select"
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#FF8C3A] focus:outline-none focus:ring-2 focus:ring-orange-200"
                >
                  <option value="">Choose vehicle</option>
                  {VEHICLE_TYPES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Time Slots */}
          <Card className="p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-4">
              <Clock className="h-4 w-4 text-[#FF8C3A]" />
              Available Time Slots
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TIME_SLOTS.map((slot) => {
                const disabled = isSlotPastForDate(selectedDate, slot)
                const active = selectedTime === slot
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedTime(slot)}
                    className={`rounded-xl border px-3 py-3 text-sm font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'border-[#FF6A00] bg-[#FF8C3A] text-white shadow-sm'
                        : 'border-orange-200 bg-orange-50/40 text-[#FF6A00] hover:bg-orange-50'
                    }`}
                  >
                    {slot}
                  </button>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Instructor Preview + Confirm Summary */}
        <div className="space-y-5">
          {instructorInfo && (
            <Card className="p-5 bg-gradient-to-br from-white to-orange-50/50">
              <p className="text-xs font-bold uppercase tracking-wide text-[#FF6A00]">
                Instructor Profile
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{instructorInfo.name}</h2>
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                <p>Experience: {instructorInfo.experience}</p>
                <p className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>
                    {instructorInfo.rating} ({instructorInfo.reviews} reviews)
                  </span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Languages className="h-4 w-4 text-[#FF8C3A]" />
                  <span>{instructorInfo.languages}</span>
                </p>
              </div>
            </Card>
          )}

          <Card className="p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Booking Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="font-medium text-slate-900">{selectedDate || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Time</span>
                <span className="font-medium text-slate-900">{selectedTime || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Instructor</span>
                <span className="font-medium text-slate-900 text-right">
                  {instructorInfo?.name || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vehicle</span>
                <span className="font-medium text-slate-900">{selectedVehicle || '—'}</span>
              </div>
            </div>

            <Button type="submit" loading={submitting} size="lg" className="w-full">
              Confirm Booking
            </Button>
          </Card>
        </div>
      </form>
    </div>
  )
}

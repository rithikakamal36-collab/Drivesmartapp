import { apiClient } from './apiClient'
import type {
  AdminBookingsResponse,
  AdminUsersResponse,
  ApiActionResponse,
  BookSlotRequest,
  BookSlotResponse,
  BookingStatus,
  GetBookingsResponse,
} from '../types'

export const bookingService = {
  async bookSlot(payload: BookSlotRequest): Promise<BookSlotResponse> {
    const { data } = await apiClient.post<BookSlotResponse>('/book_slot.php', payload)
    return data
  },

  async getUserBookings(
    email: string,
    status: BookingStatus | 'all' = 'upcoming'
  ): Promise<GetBookingsResponse> {
    const { data } = await apiClient.get<GetBookingsResponse>('/get_user_bookings.php', {
      params: { email, status },
    })
    return data
  },

  async cancelBooking(booking_id: number, email: string): Promise<ApiActionResponse> {
    const { data } = await apiClient.post<ApiActionResponse>('/cancel_booking.php', {
      booking_id,
      email,
    })
    return data
  },

  async rescheduleBooking(payload: {
    booking_id: number
    email: string
    new_date: string
    new_time: string
    instructor: string
  }): Promise<ApiActionResponse> {
    const { data } = await apiClient.post<ApiActionResponse>('/reschedule_booking.php', payload)
    return data
  },

  async getAdminBookings(): Promise<AdminBookingsResponse> {
    const { data } = await apiClient.get<AdminBookingsResponse>('/admin_get_bookings.php')
    return data
  },

  async getAdminUsers(): Promise<AdminUsersResponse> {
    const { data } = await apiClient.get<AdminUsersResponse>('/admin_get_users.php')
    return data
  },
}

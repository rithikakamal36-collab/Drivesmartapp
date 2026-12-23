import { apiClient } from './apiClient'
import type { ApiActionResponse, ProfileResponse } from '../types'

export const profileService = {
  async getProfile(email: string, userId: string | number): Promise<ProfileResponse> {
    const { data } = await apiClient.get<ProfileResponse>('/get_profile.php', {
      params: { email, user_id: userId },
    })
    return data
  },

  async updateProfile(payload: {
    user_id: string | number
    email: string
    name: string
    phone: string
    license_no: string
    location: string
  }): Promise<ApiActionResponse> {
    const { data } = await apiClient.post<ApiActionResponse>('/update_profile.php', payload)
    return data
  },
}

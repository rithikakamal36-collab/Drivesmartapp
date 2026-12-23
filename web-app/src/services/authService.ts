import { apiClient } from './apiClient'
import type { AdminLoginResponse, ApiActionResponse, LoginResponse } from '../types'

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/login.php', { email, password })
    return data
  },

  async signup(name: string, email: string, password: string): Promise<ApiActionResponse> {
    const { data } = await apiClient.post<ApiActionResponse>('/signup.php', {
      name,
      email,
      password,
    })
    return data
  },

  async userResetPassword(email: string, new_password: string): Promise<ApiActionResponse> {
    const { data } = await apiClient.post<ApiActionResponse>('/forgot_password.php', {
      email,
      new_password,
    })
    return data
  },

  async adminLogin(email: string, password: string): Promise<AdminLoginResponse> {
    const { data } = await apiClient.post<AdminLoginResponse>('/admin_login.php', {
      email,
      password,
    })
    return data
  },

  async adminResetPassword(email: string, new_password: string): Promise<ApiActionResponse> {
    const { data } = await apiClient.post<ApiActionResponse>('/admin_reset_password.php', {
      email,
      new_password,
    })
    return data
  },
}

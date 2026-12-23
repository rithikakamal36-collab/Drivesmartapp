import axios, { AxiosError } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ message?: string; error?: string }>
    if (axiosErr.response?.data?.message) return axiosErr.response.data.message
    if (axiosErr.response?.data?.error) return axiosErr.response.data.error
    if (axiosErr.code === 'ECONNABORTED') return 'Request timed out. Please check your connection.'
    if (!axiosErr.response) return 'Unable to reach DriveSmart server. Ensure XAMPP Apache is running.'
    return `Server returned HTTP ${axiosErr.response.status}`
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

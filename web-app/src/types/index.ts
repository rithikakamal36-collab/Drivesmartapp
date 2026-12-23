export type UserRole = 'user' | 'admin'

export interface UserSession {
  role: 'user'
  id: string
  name: string
  email: string
}

export interface AdminSession {
  role: 'admin'
  id: number
  name: string
  email: string
  adminRole: string
}

export type AuthSession = UserSession | AdminSession

export interface ApiActionResponse {
  success: boolean
  message: string
}

export interface LoginResponse {
  success: boolean
  message: string
  user?: {
    id: string | number
    name: string
    email: string
  }
}

export interface AdminLoginResponse {
  success: boolean
  message: string
  admin?: {
    id: number
    name: string
    email: string
    role: string
  }
}

export interface UserProfile {
  id: number | string
  name: string
  email: string
  phone: string | null
  license_no: string | null
  location: string | null
  role: string
}

export interface ProfileResponse {
  success: boolean
  message?: string
  profile?: UserProfile
}

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled'

export interface MyBooking {
  id: string | number
  user_name: string
  user_email: string
  booking_date: string
  booking_time: string
  instructor: string
  vehicle: string
  status: BookingStatus
  created_at?: string
}

export interface GetBookingsResponse {
  success: boolean
  count?: number
  bookings?: MyBooking[]
  message?: string
}

export interface BookSlotRequest {
  name: string
  email: string
  date: string
  time: string
  instructor: string
  vehicle: string
}

export interface BookSlotResponse {
  success: boolean
  message: string
  booking_id?: number
  booking?: BookSlotRequest
}

export interface AdminBooking {
  id: string | number
  user_name: string
  phone: string | null
  booking_date: string
  booking_time: string
  status: BookingStatus
}

export interface AdminBookingsResponse {
  success: boolean
  bookings: AdminBooking[]
}

export interface AdminUser {
  id: string | number
  name: string
  email: string
  phone: string | null
  role: string
}

export interface AdminUsersResponse {
  success: boolean
  users: AdminUser[]
}

export interface TestMaster {
  id: string | number
  test_name: string
  description: string
  total_questions: string | number
  duration_minutes: string | number
  difficulty: string
}

export interface GetTestsResponse {
  success: boolean
  tests: TestMaster[]
}

export interface QuestionItem {
  id: number | string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_option: 'A' | 'B' | 'C' | 'D' | string
}

export interface TestQuestionsResponse {
  success: boolean
  questions?: QuestionItem[]
  message?: string
}

export interface TestStatsResponse {
  success: boolean
  completed: number
  average_score: number
  this_week: number
  message?: string
}

export interface PredictionRequest {
  road_rules_score: number
  traffic_rules_score: number
}

export interface PredictionResponse {
  prediction?: string
  confidence?: number
  error?: string
}

export interface InstructorInfo {
  id: string
  label: string
  name: string
  experience: string
  rating: string
  reviews: number
  languages: string
}

export type FlashcardCategory = 'REGULATORY SIGN' | 'WARNING SIGN' | 'HAND SIGNAL'

export interface FlashcardItem {
  id: string
  category: FlashcardCategory
  title: string
  description: string
  action: string
  iconKey:
    | 'stop'
    | 'speed_limit'
    | 'give_way'
    | 'no_entry'
    | 'right_curve'
    | 'pedestrian'
    | 'school'
    | 'hand_right'
    | 'hand_left'
    | 'hand_stop'
}

import { apiClient } from './apiClient'
import type {
  ApiActionResponse,
  GetTestsResponse,
  PredictionRequest,
  PredictionResponse,
  TestQuestionsResponse,
  TestStatsResponse,
} from '../types'

export const testService = {
  async getTests(): Promise<GetTestsResponse> {
    const { data } = await apiClient.get<GetTestsResponse>('/get_tests.php')
    return data
  },

  async getTestQuestions(testId: number): Promise<TestQuestionsResponse> {
    const { data } = await apiClient.get<TestQuestionsResponse>('/get_test_questions.php', {
      params: { test_id: testId },
    })
    return data
  },

  async saveTestResult(email: string, test_id: number, score: number): Promise<ApiActionResponse> {
    const { data } = await apiClient.post<ApiActionResponse>('/save_test_result.php', {
      email,
      test_id,
      score,
    })
    return data
  },

  async getUserTestStats(email: string): Promise<TestStatsResponse> {
    const { data } = await apiClient.get<TestStatsResponse>('/get_user_test_stats.php', {
      params: { email },
    })
    return data
  },

  async predictResult(payload: PredictionRequest): Promise<PredictionResponse> {
    const { data } = await apiClient.post<PredictionResponse>('/predict_result.php', payload)
    return data
  },
}

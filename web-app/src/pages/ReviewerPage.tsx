import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { CardSkeleton } from '../components/ui/Skeleton'
import { testService } from '../services/testService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import { useToast } from '../store/ToastContext'
import type { QuestionItem } from '../types'

export function ReviewerPage() {
  const { testId } = useParams<{ testId: string }>()
  const numericTestId = Number(testId || 1)
  const location = useLocation()
  const navigate = useNavigate()
  const { markTestReviewed } = useAuth()
  const { showToast } = useToast()

  const stateTitle = (location.state as { testTitle?: string } | null)?.testTitle
  const testTitle =
    stateTitle || (numericTestId === 1 ? 'Traffic Signs' : 'Road Rules')

  const [questions, setQuestions] = useState<QuestionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadQuestions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await testService.getTestQuestions(numericTestId)
      if (res.success && res.questions) {
        setQuestions(res.questions)
        markTestReviewed(numericTestId)
      } else {
        setError(res.message || 'Failed to load study questions')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load study questions'))
    } finally {
      setLoading(false)
    }
  }, [numericTestId, markTestReviewed])

  useEffect(() => {
    loadQuestions()
  }, [loadQuestions])

  const handleFinishStudy = () => {
    markTestReviewed(numericTestId)
    showToast('Awesome! You are ready to take the test.', 'success')
    navigate(`/tests/${numericTestId}/take`, { state: { testTitle } })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/tests')}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{testTitle} Reviewer</h1>
            <p className="text-sm text-slate-500">
              Correct answers are highlighted in green. Review all questions before taking the test.
            </p>
          </div>
        </div>

        <Button onClick={handleFinishStudy}>Start Test Now</Button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <CardSkeleton rows={4} />
          <CardSkeleton rows={4} />
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const correct = (q.correct_option || '').trim().toUpperCase()
            const options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[] = [
              { key: 'A', text: q.option_a },
              { key: 'B', text: q.option_b },
              { key: 'C', text: q.option_c },
              { key: 'D', text: q.option_d },
            ]
            return (
              <Card key={q.id} className="p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-[#FF6A00]">
                    {idx + 1}
                  </span>
                  <h2 className="text-base font-bold text-slate-900">{q.question_text}</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-10">
                  {options.map((opt) => {
                    const isCorrect = correct === opt.key
                    return (
                      <div
                        key={opt.key}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
                          isCorrect
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700'
                        }`}
                      >
                        <span>
                          <span className="font-bold mr-1.5">{opt.key}.</span>
                          {opt.text}
                        </span>
                        {isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                      </div>
                    )
                  })}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { CardSkeleton } from '../components/ui/Skeleton'
import { testService } from '../services/testService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import { useToast } from '../store/ToastContext'
import type { QuestionItem } from '../types'

export function QuizPage() {
  const { testId } = useParams<{ testId: string }>()
  const numericTestId = Number(testId || 1)
  const location = useLocation()
  const navigate = useNavigate()
  const { session, saveLocalTestScore } = useAuth()
  const { showToast } = useToast()

  const stateTitle = (location.state as { testTitle?: string } | null)?.testTitle
  const testTitle =
    stateTitle || (numericTestId === 1 ? 'Traffic Signs Test' : 'Road Rules Test')

  const [questions, setQuestions] = useState<QuestionItem[]>([])
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadQuestions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await testService.getTestQuestions(numericTestId)
      if (res.success && res.questions) {
        setQuestions(res.questions)
      } else {
        setError(res.message || 'No questions found for this test.')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load questions'))
    } finally {
      setLoading(false)
    }
  }, [numericTestId])

  useEffect(() => {
    loadQuestions()
  }, [loadQuestions])

  const answeredCount = Object.keys(answers).length
  const totalCount = questions.length
  const progressPct = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0

  const handleSubmit = async () => {
    if (answeredCount < totalCount) {
      showToast(
        `Please answer all questions before submitting (${answeredCount}/${totalCount})`,
        'error'
      )
      return
    }

    let score = 0
    for (const q of questions) {
      const chosen = answers[String(q.id)]
      if (chosen && chosen.toUpperCase() === (q.correct_option || '').trim().toUpperCase()) {
        score++
      }
    }

    setSubmitting(true)
    const updatedScores = saveLocalTestScore(numericTestId, score)

    try {
      if (session?.email) {
        await testService.saveTestResult(session.email, numericTestId, score)
      }
      showToast(`Test Completed! Final Score: ${score}/${totalCount}`, 'success')

      // Trigger AI prediction when both Traffic Signs (1) and Road Rules (2) scores exist
      if (
        updatedScores.traffic_rules_score !== undefined &&
        updatedScores.road_rules_score !== undefined
      ) {
        navigate('/ai-result', {
          replace: true,
          state: {
            roadScore: updatedScores.road_rules_score,
            trafficScore: updatedScores.traffic_rules_score,
            score,
            totalQuestions: totalCount,
            testTitle,
          },
        })
      } else {
        navigate('/tests', { replace: true })
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save test result'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-0 lg:top-0 z-20 rounded-2xl bg-white/95 backdrop-blur-xs border border-orange-100 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/tests')}>
              <ArrowLeft className="h-4 w-4" />
              Exit
            </Button>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{testTitle}</h1>
              <p className="text-xs text-slate-500">
                Answered {answeredCount} of {totalCount}
              </p>
            </div>
          </div>

          <Button loading={submitting} onClick={handleSubmit} disabled={loading || totalCount === 0}>
            Submit Test
          </Button>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-orange-100">
          <div
            className="h-full bg-[#FF8C3A] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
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
            const qKey = String(q.id)
            const selected = answers[qKey]
            const options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[] = [
              { key: 'A', text: q.option_a },
              { key: 'B', text: q.option_b },
              { key: 'C', text: q.option_c },
              { key: 'D', text: q.option_d },
            ]

            return (
              <Card key={q.id} className="p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-[#FF6A00]">
                    {idx + 1}
                  </span>
                  <h2 className="text-base font-bold text-slate-900">{q.question_text}</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-10">
                  {options.map((opt) => {
                    const isSelected = selected === opt.key
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [qKey]: opt.key,
                          }))
                        }
                        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#FF6A00] bg-orange-50 text-[#FF6A00] font-semibold ring-2 ring-orange-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-orange-200 hover:bg-orange-50/30'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isSelected
                              ? 'bg-[#FF8C3A] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {opt.key}
                        </span>
                        <span>{opt.text}</span>
                      </button>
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

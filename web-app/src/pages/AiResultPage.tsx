import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, RefreshCw, Sparkles, XCircle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { CardSkeleton } from '../components/ui/Skeleton'
import { testService } from '../services/testService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'

interface AiLocationState {
  roadScore?: number
  trafficScore?: number
  score?: number
  totalQuestions?: number
  testTitle?: string
}

export function AiResultPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { getTestScores } = useAuth()

  const state = (location.state as AiLocationState | null) || {}
  const stored = getTestScores()

  const roadScore = state.roadScore ?? stored.road_rules_score
  const trafficScore = state.trafficScore ?? stored.traffic_rules_score

  const [prediction, setPrediction] = useState<string>('')
  const [confidence, setConfidence] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const runPrediction = useCallback(async () => {
    if (roadScore === undefined || trafficScore === undefined) {
      setError('Complete both Traffic Signs and Road Rules tests to run AI eligibility prediction.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    try {
      const res = await testService.predictResult({
        road_rules_score: roadScore,
        traffic_rules_score: trafficScore,
      })

      if (res.error) {
        setError(res.error)
      } else if (res.prediction) {
        setPrediction(res.prediction)
        setConfidence(res.confidence ?? 0)
      } else {
        setError('AI prediction service returned an empty response.')
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to reach AI prediction service'))
    } finally {
      setLoading(false)
    }
  }, [roadScore, trafficScore])

  useEffect(() => {
    runPrediction()
  }, [runPrediction])

  const isPass = prediction.toUpperCase() === 'PASS'
  const confidencePct = Math.round(confidence * 100)

  return (
    <div className="mx-auto max-w-xl py-6 space-y-6">
      <Card className="p-7 text-center space-y-5 shadow-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-[#FF6A00]">
          <Sparkles className="h-7 w-7" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Eligibility Prediction</h1>
          {state.testTitle && (
            <p className="mt-1 text-sm text-slate-500">
              Latest Test: {state.testTitle} ({state.score}/{state.totalQuestions})
            </p>
          )}
        </div>

        {loading ? (
          <CardSkeleton rows={3} />
        ) : error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-left space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Prediction Service Unavailable
                </p>
                <p className="mt-1 text-xs text-amber-800">{error}</p>
                <p className="mt-1 text-xs text-amber-700">
                  Ensure the local Python prediction API is running on <code>127.0.0.1:5000</code>.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={runPrediction}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Prediction
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`mx-auto inline-flex items-center gap-2 rounded-full px-5 py-2 text-base font-extrabold ${
                isPass
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {isPass ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              {isPass ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
            </div>

            <div className="inline-block rounded-xl bg-orange-50 px-4 py-1.5 text-sm font-semibold text-[#FF6A00]">
              AI Confidence: {confidencePct}%
            </div>

            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {isPass
                ? "Excellent work! Your performance indicates you are ready for the driver's license test."
                : 'We recommend more practice. Review the road rules and try again to improve your score.'}
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
          <Button variant="outline" className="flex-1" onClick={() => navigate('/tests')}>
            Back to Tests
          </Button>
          <Button className="flex-1" onClick={() => navigate('/dashboard')}>
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Award, BookOpen, CheckCircle2, Clock, FileCheck2, Layers } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { CardSkeleton } from '../components/ui/Skeleton'
import { testService } from '../services/testService'
import { getErrorMessage } from '../services/apiClient'
import { useAuth } from '../store/AuthContext'
import type { TestMaster, TestStatsResponse } from '../types'

export function PracticeTestsPage() {
  const { session, getReviewedTests } = useAuth()
  const navigate = useNavigate()

  const [tests, setTests] = useState<TestMaster[]>([])
  const [stats, setStats] = useState<TestStatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [gateTest, setGateTest] = useState<TestMaster | null>(null)

  const reviewedMap = getReviewedTests()

  const loadPage = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [testsRes, statsRes] = await Promise.all([
        testService.getTests(),
        session?.email
          ? testService.getUserTestStats(session.email)
          : Promise.resolve(null),
      ])
      if (testsRes.success) {
        setTests(testsRes.tests || [])
      }
      if (statsRes && statsRes.success) {
        setStats(statsRes)
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load practice tests'))
    } finally {
      setLoading(false)
    }
  }, [session?.email])

  useEffect(() => {
    loadPage()
  }, [loadPage])

  const handleStartTest = (test: TestMaster) => {
    const id = Number(test.id)
    if (!reviewedMap[id]) {
      setGateTest(test)
      return
    }
    navigate(`/tests/${id}/take`, { state: { testTitle: test.test_name } })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Practice Test</h1>
          <p className="text-sm text-slate-500">Prepare for your driving exam</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/flashcards')}>
          <Layers className="h-4 w-4" />
          Traffic Sign Flashcards
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-[#FF8C3A]">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold text-slate-900">{stats ? stats.completed : 0}</p>
          <p className="text-xs text-slate-500">Completed</p>
        </Card>
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Award className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold text-slate-900">
            {stats ? `${stats.average_score}%` : '0%'}
          </p>
          <p className="text-xs text-slate-500">Avg Score</p>
        </Card>
        <Card className="p-4 text-center">
          <div className="mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <FileCheck2 className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold text-slate-900">{stats ? stats.this_week : 0}</p>
          <p className="text-xs text-slate-500">This Week</p>
        </Card>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Test Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <CardSkeleton rows={4} />
          <CardSkeleton rows={4} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tests.map((test) => {
            const id = Number(test.id)
            const reviewed = Boolean(reviewedMap[id])
            return (
              <Card key={test.id} className="p-6 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{test.test_name}</h2>
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#FF6A00] border border-orange-200">
                      {test.difficulty || 'Intermediate'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{test.description}</p>

                  <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-[#FF8C3A]" />
                      {test.total_questions} questions
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#FF8C3A]" />
                      {test.duration_minutes} min
                    </span>
                    {reviewed && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Reviewed
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      navigate(`/tests/${id}/review`, { state: { testTitle: test.test_name } })
                    }
                  >
                    Review
                  </Button>
                  <Button className="flex-1" onClick={() => handleStartTest(test)}>
                    Start Test
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Review Gate Modal */}
      <Modal
        open={Boolean(gateTest)}
        title="Review Material First"
        onClose={() => setGateTest(null)}
      >
        <p className="text-sm text-slate-600">
          Please review the study questions for{' '}
          <span className="font-semibold text-slate-900">{gateTest?.test_name}</span> at least once
          before starting the test.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setGateTest(null)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (!gateTest) return
              const id = Number(gateTest.id)
              const title = gateTest.test_name
              setGateTest(null)
              navigate(`/tests/${id}/review`, { state: { testTitle: title } })
            }}
          >
            Go to Reviewer
          </Button>
        </div>
      </Modal>
    </div>
  )
}

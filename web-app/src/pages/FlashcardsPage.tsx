import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { TrafficSignIcon } from '../components/ui/TrafficSignIcon'
import { useToast } from '../store/ToastContext'
import { FLASHCARDS } from '../utils/constants'

export function FlashcardsPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState<boolean[]>(() =>
    Array.from({ length: FLASHCARDS.length }, () => false)
  )

  const current = FLASHCARDS[currentIndex]
  const masteredCount = mastered.filter(Boolean).length

  const categoryColor =
    current.category === 'REGULATORY SIGN'
      ? 'text-[#DC3545] bg-red-50 border-red-200'
      : current.category === 'WARNING SIGN'
        ? 'text-[#FF6A00] bg-orange-50 border-orange-200'
        : 'text-[#4D77FF] bg-blue-50 border-blue-200'

  const goTo = (nextIdx: number) => {
    setFlipped(false)
    setCurrentIndex(nextIdx)
  }

  const handleMark = (isGotIt: boolean) => {
    setMastered((prev) => prev.map((v, i) => (i === currentIndex ? isGotIt : v)))
    showToast(isGotIt ? 'Marked as Mastered!' : 'Marked to study again.', isGotIt ? 'success' : 'info')
    if (currentIndex < FLASHCARDS.length - 1) {
      window.setTimeout(() => goTo(currentIndex + 1), 350)
    } else if (isGotIt) {
      showToast('Great job! You have studied the entire deck!', 'success')
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/tests')}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Traffic Sign Flashcards</h1>
            <p className="text-sm text-slate-500">Click card to flip between sign and driving rule</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
          Got It: {masteredCount}/{FLASHCARDS.length}
        </span>
      </div>

      {/* Progress */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium text-slate-500">
          <span>
            Card {currentIndex + 1} of {FLASHCARDS.length}
          </span>
          <span>{Math.round(((currentIndex + 1) / FLASHCARDS.length) * 100)}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-orange-100 overflow-hidden">
          <div
            className="h-full bg-[#FF8C3A] transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / FLASHCARDS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1000">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setFlipped((f) => !f)
            }
          }}
          className={`relative min-h-[320px] w-full cursor-pointer transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <Card className="absolute inset-0 backface-hidden p-8 flex flex-col items-center justify-center text-center gap-5">
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${categoryColor}`}>
              {current.category}
            </span>
            <TrafficSignIcon iconKey={current.iconKey} />
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <RotateCw className="h-3.5 w-3.5" />
              Tap to reveal meaning &amp; driving action
            </p>
          </Card>

          {/* Back */}
          <Card className="absolute inset-0 backface-hidden rotate-y-180 p-7 flex flex-col justify-between">
            <div>
              <span className={`rounded-full border px-3 py-1 text-xs font-bold ${categoryColor}`}>
                {current.category}
              </span>
              <h2 className="mt-4 text-xl font-bold text-slate-900">{current.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{current.description}</p>
            </div>

            <div className="mt-4 rounded-xl bg-orange-50/80 border border-orange-100 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#FF6A00]">
                Recommended Action
              </p>
              <p className="mt-1 text-sm text-slate-800">{current.action}</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            disabled={currentIndex === 0}
            onClick={() => goTo(currentIndex - 1)}
            className="flex-1 sm:flex-initial"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={currentIndex === FLASHCARDS.length - 1}
            onClick={() => goTo(currentIndex + 1)}
            className="flex-1 sm:flex-initial"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleMark(false)}
            className="flex-1 sm:flex-initial"
          >
            Study Again
          </Button>
          <Button
            variant="success"
            size="sm"
            onClick={() => handleMark(true)}
            className="flex-1 sm:flex-initial"
          >
            <Check className="h-4 w-4" />
            {mastered[currentIndex] ? 'Got It! (Saved)' : 'Got It!'}
          </Button>
        </div>
      </div>
    </div>
  )
}

import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarCheck, Car, ShieldCheck } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { useAuth } from '../store/AuthContext'

export function LandingPage() {
  const { session } = useAuth()

  if (session) {
    return <Navigate to={session.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />
  }

  return (
    <div className="min-h-screen bg-[#FFF8F6] flex flex-col justify-between">
      <header className="mx-auto w-full max-w-6xl px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6A00] text-white shadow-sm">
            <Car className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-slate-900">DriveSmart</span>
        </div>
        <Link
          to="/role"
          className="text-sm font-semibold text-[#FF6A00] hover:text-orange-700 transition-colors"
        >
          Sign In
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6 py-12 flex flex-col items-center text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-orange-100/80 text-[#FF6A00] shadow-inner">
          <Car className="h-12 w-12" />
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#FF6A00]">
          Smart Drive
        </h1>
        <p className="mt-3 text-lg sm:text-xl text-slate-600 font-medium">
          Drive smarter. Live better.
        </p>
        <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-500">
          Book behind-the-wheel driving sessions, master traffic signs with interactive flashcards,
          take practice exams, and check your AI pass-eligibility prediction — synced with your
          DriveSmart mobile account.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link to="/role" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-56 bg-[#FF6A00] hover:bg-orange-600">
              Get Started
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-5 w-full text-left">
          <div className="rounded-2xl bg-white p-5 border border-orange-100 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-[#FF8C3A] flex items-center justify-center mb-3">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900">Easy Slot Booking</h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose your preferred date, certified instructor, vehicle type, and time slot.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 border border-orange-100 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900">Practice & Flashcards</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review study questions, flip traffic sign flashcards, and track your test scores.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 border border-orange-100 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-slate-900">AI Eligibility Check</h2>
            <p className="mt-1 text-sm text-slate-500">
              Receive instant license-readiness predictions from your combined test performance.
            </p>
          </div>
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-slate-400">
        DriveSmart Web Portal &middot; Connected to DriveSmart PHP &amp; MySQL Backend
      </footer>
    </div>
  )
}

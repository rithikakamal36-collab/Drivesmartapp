import { useNavigate } from 'react-router-dom'
import { BarChart3, Calendar, CheckCircle2, Crown, FileCheck2, Headphones } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useToast } from '../store/ToastContext'

export function SubscriptionPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const handlePlanSelect = (planName: string) => {
    showToast(
      `${planName} billing is only available via Google Play in the Android app. Continuing to your portal.`,
      'info'
    )
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#FFF5EC] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFE6CC] text-[#FF8C3A] shadow-xs">
            <Crown className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Unlock Premium</h1>
          <p className="mt-1 text-sm text-slate-500">Get unlimited access to all features</p>
        </div>

        <Card className="p-5 space-y-3">
          {[
            { icon: Calendar, text: 'Book unlimited slots' },
            { icon: FileCheck2, text: 'Unlimited practice tests' },
            { icon: Headphones, text: 'Priority support' },
            { icon: BarChart3, text: 'Advanced analytics' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.text} className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-[#FF8C3A]" />
                <span className="text-sm font-medium text-slate-700">{item.text}</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-500 ml-auto" />
              </div>
            )
          })}
        </Card>

        <div className="space-y-3">
          <h2 className="text-center text-sm font-bold text-slate-800 uppercase tracking-wide">
            Select Plan
          </h2>

          <Card className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900">Monthly Plan</p>
              <p className="text-base font-bold text-[#FF8C3A]">$9.99/month</p>
            </div>
            <Button size="sm" onClick={() => handlePlanSelect('Monthly Plan')}>
              Select
            </Button>
          </Card>

          <Card className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-slate-900">Yearly Plan</p>
                <span className="rounded-md bg-[#28A745] px-2 py-0.5 text-[11px] font-bold text-white">
                  Save 20%
                </span>
              </div>
              <p className="text-base font-bold text-[#FF8C3A]">$95.99/year</p>
            </div>
            <Button size="sm" onClick={() => handlePlanSelect('Yearly Plan')}>
              Select
            </Button>
          </Card>
        </div>

        <Button
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => navigate('/dashboard', { replace: true })}
        >
          Continue without Premium
        </Button>

        <p className="text-center text-xs text-slate-500">
          7-day free trial, then $9.99/month &middot; In-app billing is managed on Android.
        </p>
      </div>
    </div>
  )
}

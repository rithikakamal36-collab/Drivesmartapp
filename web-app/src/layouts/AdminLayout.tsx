import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../store/AuthContext'
import { Button } from '../components/ui/Button'

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/role', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#FFF5EC] flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-orange-100 shadow-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF9A3C] to-[#FF6A00] text-white">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-slate-900">DriveSmart</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#FF6A00] border border-orange-200">
                  <ShieldCheck className="h-3 w-3" />
                  Admin Control Center
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Signed in as {session?.name} ({session?.email})
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  )
}

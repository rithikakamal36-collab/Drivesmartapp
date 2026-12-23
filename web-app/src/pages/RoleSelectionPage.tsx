import { Link } from 'react-router-dom'
import { ArrowLeft, Shield, User } from 'lucide-react'
import { Card } from '../components/ui/Card'

export function RoleSelectionPage() {
  return (
    <div className="min-h-screen bg-[#FFF8F0] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#FF6A00] mb-5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <Card className="p-7 shadow-lg">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[#FF8C3A]">Welcome to DriveSmart</h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to continue your learning journey
            </p>
          </div>

          <div className="mt-7 space-y-4">
            <Link to="/admin/login" className="block">
              <div className="flex items-center gap-4 rounded-xl border border-orange-100 bg-white p-4 transition-all hover:border-[#FF8C3A] hover:bg-orange-50/40 hover:shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100/80 text-[#FF8C3A]">
                  <Shield className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">Admin</h2>
                  <p className="text-xs text-slate-500">Manage your teaching dashboard</p>
                </div>
              </div>
            </Link>

            <Link to="/login" className="block">
              <div className="flex items-center gap-4 rounded-xl border border-orange-100 bg-white p-4 transition-all hover:border-[#FF8C3A] hover:bg-orange-50/40 hover:shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100/80 text-[#FF8C3A]">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">User</h2>
                  <p className="text-xs text-slate-500">Access your learning portal</p>
                </div>
              </div>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}

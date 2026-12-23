import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  CalendarPlus,
  Car,
  ClipboardList,
  FileCheck2,
  Home,
  Layers,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../store/AuthContext'
import { getInitials } from '../utils/formatters'

const navItems = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/book-slot', label: 'Book Slot', icon: CalendarPlus },
  { to: '/tests', label: 'Practice Tests', icon: FileCheck2 },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
  { to: '/bookings', label: 'My Bookings', icon: ClipboardList },
  { to: '/profile', label: 'Profile', icon: User },
]

export function UserLayout({ children }: { children: React.ReactNode }) {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#FFF5EC] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-orange-100 shadow-xs">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-orange-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF9A3C] to-[#FF6A00] text-white shadow-sm">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">DriveSmart</span>
            <p className="text-xs text-slate-500">Learner Portal</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-orange-50 text-[#FF6A00] font-semibold'
                      : 'text-[#22333B] hover:bg-orange-50/60 hover:text-[#FF6A00]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-orange-100">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-[#FF6A00]">
              {getInitials(session?.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{session?.name}</p>
              <p className="truncate text-xs text-slate-500">{session?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-white/95 backdrop-blur-xs border-b border-orange-100 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF8C3A] text-white">
            <Car className="h-4 w-4" />
          </div>
          <span className="font-bold text-slate-900">DriveSmart</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded-lg p-2 text-slate-700 hover:bg-orange-50 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/40" onClick={() => setMobileOpen(false)}>
          <div
            className="w-72 h-full bg-white p-4 flex flex-col justify-between shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-orange-100">
                <span className="font-bold text-slate-900">Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 text-slate-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                          isActive
                            ? 'bg-orange-50 text-[#FF6A00] font-semibold'
                            : 'text-[#22333B] hover:bg-orange-50/60'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  )
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-8">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>

      {/* Mobile Bottom Nav (mirrors Android BottomNavigationView) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-orange-100 flex items-center justify-around py-1.5">
        {navItems
          .filter((i) => i.to !== '/flashcards')
          .map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                    isActive ? 'text-[#FF6A00]' : 'text-[#22333B]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label === 'Practice Tests' ? 'Test' : item.label}</span>
              </NavLink>
            )
          })}
      </nav>
    </div>
  )
}

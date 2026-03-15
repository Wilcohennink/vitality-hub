'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Heart, LayoutDashboard, Trophy, Users, ClipboardCheck, BarChart3, LogOut, Flame, Star,
} from 'lucide-react'
import {
  getUser, clearUser, getTotalePunten, getLangestStreak, type VitalityUser,
} from '../_lib/vitality-store'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/challenges', label: 'Challenges', icon: Trophy },
  { href: '/habits', label: 'Gewoontes', icon: Heart },
  { href: '/team', label: 'Team', icon: Users },
  { href: '/surveys', label: 'Enquêtes', icon: ClipboardCheck },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUserState] = useState<VitalityUser | null>(null)
  const [punten, setPunten] = useState(0)
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    const sync = () => {
      const u = getUser()
      if (!u) { router.push('/'); return }
      setUserState(u)
      setPunten(getTotalePunten())
      setStreak(getLangestStreak())
    }
    sync()
    window.addEventListener('vitality-update', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('vitality-update', sync)
      window.removeEventListener('storage', sync)
    }
  }, [router])

  const handleLogout = () => { clearUser(); window.location.href = '/' }

  if (!user) return null
  const isAdmin = user.isAdmin

  return (
    <div className="min-h-screen bg-gradient-mesh">
      {/* Glassmorphism Header */}
      <header className="glass-strong sticky top-0 z-50 border-b border-white/20 shadow-sm shadow-black/[0.03]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 transition-transform group-hover:scale-105">
                  <Heart className="h-5 w-5 text-white" />
                </div>
                <div className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div>
                <div className="text-lg font-bold gradient-text">VitalityHub</div>
                <div className="hidden text-[10px] font-medium uppercase tracking-widest text-gray-400 sm:block">{user.bedrijf}</div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname?.startsWith(href + '/')
                return (
                  <Link key={href} href={href}>
                    <button
                      className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                          : 'text-gray-500 hover:bg-white/60 hover:text-gray-900'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </button>
                  </Link>
                )
              })}
              {isAdmin && (
                <Link href="/hr">
                  <button
                    className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                      pathname?.startsWith('/hr')
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                        : 'text-gray-500 hover:bg-white/60 hover:text-gray-900'
                    }`}
                  >
                    <BarChart3 className="h-4 w-4" />
                    HR
                  </button>
                </Link>
              )}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-2.5">
              {/* Stats pills */}
              <div className="hidden items-center gap-2 sm:flex">
                <div className="flex items-center gap-1.5 rounded-full bg-amber-50/80 px-3 py-1.5 ring-1 ring-amber-200/50">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-xs font-bold text-amber-700">{punten}</span>
                </div>
                {streak > 0 && (
                  <div className="flex items-center gap-1.5 rounded-full bg-red-50/80 px-3 py-1.5 ring-1 ring-red-200/50">
                    <Flame className="h-3.5 w-3.5 text-red-500" />
                    <span className="text-xs font-bold text-red-600">{streak}d</span>
                  </div>
                )}
              </div>

              {/* Avatar */}
              <div className="flex items-center gap-2.5 rounded-2xl bg-white/60 px-3 py-1.5 ring-1 ring-black/5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-bold text-white shadow-sm">
                  {user.naam.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <span className="hidden text-sm font-semibold text-gray-700 sm:block">{user.naam}</span>
              </div>

              <button
                onClick={handleLogout}
                title="Uitloggen"
                className="rounded-xl p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="border-t border-white/20 md:hidden">
          <div className="flex justify-center gap-1 overflow-x-auto px-2 py-2">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname?.startsWith(href + '/')
              return (
                <Link key={href} href={href}>
                  <button
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm'
                        : 'text-gray-500 hover:bg-white/50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                </Link>
              )
            })}
          </div>
        </div>
      </header>

      <main className="animate-fade-in-up">{children}</main>

      <footer className="mt-16 border-t border-emerald-100/50 bg-white/40 py-6">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-400">
          <p className="font-medium">VitalityHub</p>
          <p className="mt-0.5 text-xs">Employee Wellbeing Platform</p>
        </div>
      </footer>
    </div>
  )
}

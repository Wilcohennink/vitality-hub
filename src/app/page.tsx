'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Heart, Trophy, Users, BarChart3, Activity, Brain, Sparkles, Shield,
  ArrowRight, Zap, Target,
} from 'lucide-react'
import { getUser, setUser, TEAMS, BEDRIJFSCODE, type VitalityUser } from './_lib/vitality-store'

const FEATURES = [
  { icon: Heart, label: 'Gezondheids Score', beschrijving: 'Realtime vitaliteitsmeting met persoonlijk actieplan', gradient: 'from-emerald-500 to-teal-600' },
  { icon: Trophy, label: 'Challenges', beschrijving: '12+ interactieve teamuitdagingen met beloningen', gradient: 'from-indigo-500 to-purple-600' },
  { icon: Activity, label: 'Habit Tracking', beschrijving: 'Bouw duurzame gewoontes met streak-systeem', gradient: 'from-amber-500 to-orange-600' },
  { icon: Users, label: 'Team Competitie', beschrijving: 'Leaderboards en team-vs-team rankings', gradient: 'from-pink-500 to-rose-600' },
  { icon: Brain, label: 'Welzijns Enquêtes', beschrijving: 'Anonieme pulse surveys met inzichten', gradient: 'from-violet-500 to-purple-600' },
  { icon: BarChart3, label: 'HR Analytics', beschrijving: 'Organisatie-breed dashboard met trends', gradient: 'from-emerald-500 to-green-600' },
]

const STATS = [
  { value: '12+', label: 'Challenges', icon: Target },
  { value: '15', label: 'Habits', icon: Zap },
  { value: '10', label: 'Badges', icon: Trophy },
]

export default function LoginPage() {
  const router = useRouter()
  const [naam, setNaam] = useState('')
  const [email, setEmail] = useState('')
  const [bedrijf, setBedrijf] = useState('')
  const [team, setTeam] = useState(TEAMS[0])
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const user = getUser()
    if (user) router.push('/dashboard')
  }, [router])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (code.toUpperCase() !== BEDRIJFSCODE) { setError('Ongeldige bedrijfscode'); return }
    if (!naam.trim() || !email.trim()) { setError('Vul alle velden in'); return }
    const user: VitalityUser = {
      naam: naam.trim(), email: email.trim().toLowerCase(),
      bedrijf: bedrijf.trim() || 'Demo Bedrijf', team,
      startDatum: new Date().toISOString().split('T')[0],
      isAdmin: email.toLowerCase().includes('admin') || email.toLowerCase().includes('hr'),
    }
    setUser(user)
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-mesh">
      {/* Floating header */}
      <div className="glass-strong sticky top-0 z-50 border-b border-white/20">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25">
                  <Heart className="h-5 w-5 text-white" />
                </div>
                <div className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-emerald-400 animate-pulse-glow" />
              </div>
              <div>
                <div className="text-lg font-bold gradient-text">VitalityHub</div>
                <div className="text-[10px] font-medium uppercase tracking-widest text-gray-400">Employee Wellbeing</div>
              </div>
            </div>
            <div className="hidden items-center gap-6 sm:flex">
              {STATS.map(s => (
                <div key={s.label} className="flex items-center gap-2">
                  <s.icon className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm font-bold text-gray-900">{s.value}</span>
                  <span className="text-xs text-gray-400">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Left — Hero */}
          <div className="animate-fade-in-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-xs font-semibold text-emerald-700">De toekomst van werknemerswelzijn</span>
            </div>

            <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Investeer in de{' '}
              <span className="gradient-text-vivid">vitaliteit</span>
              {' '}van je team
            </h1>

            <p className="mb-10 max-w-lg text-lg leading-relaxed text-gray-500">
              Challenges, habit tracking en team competities in één modern platform.
              Bouw een gezondere werkcultuur met meetbare resultaten.
            </p>

            {/* Feature grid */}
            <div className="grid gap-3 sm:grid-cols-2">
              {FEATURES.map((f, idx) => (
                <div
                  key={f.label}
                  className="card-hover glass group flex items-start gap-3 rounded-2xl p-4 animate-fade-in-up"
                  style={{ animationDelay: `${idx * 80}ms`, opacity: 0, animationFillMode: 'forwards' }}
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${f.gradient} shadow-lg`}>
                    <f.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900 group-hover:text-emerald-700 transition-colors">{f.label}</div>
                    <div className="text-xs leading-relaxed text-gray-500">{f.beschrijving}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-2 text-sm text-gray-400">
              <Shield className="h-4 w-4" />
              <span>Privacy-first — alle data is anoniem en GDPR-compliant</span>
            </div>
          </div>

          {/* Right — Login */}
          <div className="flex justify-center lg:justify-end animate-scale-in">
            <div className="w-full max-w-md">
              {/* Login card */}
              <div className="glass-strong rounded-3xl p-8 shadow-2xl shadow-emerald-500/5 card-glow">
                <div className="mb-6 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30">
                    <Heart className="h-7 w-7 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Welkom bij VitalityHub</h2>
                  <p className="mt-1 text-sm text-gray-500">Log in met je bedrijfscode</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="code" className="text-xs font-semibold uppercase tracking-wider text-gray-500">Bedrijfscode</Label>
                    <Input id="code" placeholder="Voer bedrijfscode in" value={code} onChange={e => setCode(e.target.value)}
                      className="mt-1.5 h-11 rounded-xl border-gray-200/80 bg-white/50 text-sm transition-all focus:bg-white focus:ring-2 focus:ring-emerald-500/20" />
                    <p className="mt-1 text-[11px] text-gray-400">Demo: <span className="font-mono font-semibold text-emerald-600">{BEDRIJFSCODE}</span></p>
                  </div>
                  <div>
                    <Label htmlFor="naam" className="text-xs font-semibold uppercase tracking-wider text-gray-500">Naam</Label>
                    <Input id="naam" placeholder="Jan Jansen" value={naam} onChange={e => setNaam(e.target.value)}
                      className="mt-1.5 h-11 rounded-xl border-gray-200/80 bg-white/50 text-sm transition-all focus:bg-white focus:ring-2 focus:ring-emerald-500/20" />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-gray-500">E-mail</Label>
                    <Input id="email" type="email" placeholder="jan@bedrijf.nl" value={email} onChange={e => setEmail(e.target.value)}
                      className="mt-1.5 h-11 rounded-xl border-gray-200/80 bg-white/50 text-sm transition-all focus:bg-white focus:ring-2 focus:ring-emerald-500/20" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="bedrijf" className="text-xs font-semibold uppercase tracking-wider text-gray-500">Bedrijf</Label>
                      <Input id="bedrijf" placeholder="Optioneel" value={bedrijf} onChange={e => setBedrijf(e.target.value)}
                        className="mt-1.5 h-11 rounded-xl border-gray-200/80 bg-white/50 text-sm transition-all focus:bg-white focus:ring-2 focus:ring-emerald-500/20" />
                    </div>
                    <div>
                      <Label htmlFor="team" className="text-xs font-semibold uppercase tracking-wider text-gray-500">Team</Label>
                      <select id="team" value={team} onChange={e => setTeam(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-gray-200/80 bg-white/50 px-3 text-sm transition-all focus:bg-white focus:ring-2 focus:ring-emerald-500/20">
                        {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600">{error}</div>
                  )}

                  <Button type="submit"
                    className="h-12 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-xl hover:shadow-emerald-500/30 hover:brightness-105">
                    Aan de slag <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>

                <div className="mt-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 p-3 text-center text-[11px] text-gray-500">
                  Demo-omgeving • HR toegang: email met &quot;admin&quot; of &quot;hr&quot;
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  BarChart3, Users, Heart, Trophy, ClipboardCheck, Download, ArrowUpDown,
  Flame, Star, Award,
} from 'lucide-react'
import { getUser, getHRStats, SURVEY_VRAGEN, SURVEY_EMOJIS } from '../../_lib/vitality-store'

type SortKey = 'naam' | 'team' | 'score' | 'punten' | 'streak' | 'badges'

export default function HRDashboardPage() {
  const router = useRouter()
  const [sortKey, setSortKey] = useState<SortKey>('punten')
  const [sortAsc, setSortAsc] = useState(false)
  const [, setTick] = useState(0)

  useEffect(() => {
    const user = getUser()
    if (!user) { router.push('/'); return }
    if (!user.isAdmin && !user.email?.includes('admin') && !user.email?.includes('hr')) {
      router.push('/dashboard')
    }
  }, [router])

  useEffect(() => {
    const refresh = () => setTick(t => t + 1)
    window.addEventListener('vitality-update', refresh)
    return () => window.removeEventListener('vitality-update', refresh)
  }, [])

  const stats = getHRStats()
  if (!stats.isAdmin) return null

  const handleSort = (key: SortKey) => {
    if (sortKey === key) { setSortAsc(!sortAsc) } else { setSortKey(key); setSortAsc(false) }
  }

  const sortedMedewerkers = [...stats.medewerkers].sort((a, b) => {
    const aVal = a[sortKey]
    const bVal = b[sortKey]
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    }
    return sortAsc ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number)
  })

  const handleCSVExport = () => {
    const BOM = '\uFEFF'
    const header = 'Naam,Team,Score,Punten,Streak,Badges\n'
    const rows = sortedMedewerkers.map(m =>
      `"${m.naam}","${m.team}",${m.score},${m.punten},${m.streak},${m.badges}`
    ).join('\n')
    const blob = new Blob([BOM + header + rows], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vitalityhub-rapport-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const maxBarValue = Math.max(...stats.categoriePopulariteit.map(c => c.deelnames))

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div
        className="mb-6 flex items-center justify-between animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
      >
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-gray-900">HR Dashboard</h1>
            <span className="rounded-full bg-indigo-50/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700 ring-1 ring-indigo-200/50">
              Admin
            </span>
          </div>
          <p className="text-sm text-gray-500">Organisatie-breed vitaliteitsoverzicht</p>
        </div>
        <button
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white/80 px-4 py-2 text-sm font-bold text-gray-700 transition-all hover:bg-gray-50 active:scale-[0.98]"
          onClick={handleCSVExport}
        >
          <Download className="h-4 w-4" /> CSV Export
        </button>
      </div>

      {/* Overview stats */}
      <div
        className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4 animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '100ms', animationFillMode: 'forwards' }}
      >
        {[
          { icon: Users, value: `${stats.actiefPercentage}%`, label: 'Actieve deelname', grad: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20' },
          { icon: Heart, value: String(stats.gemiddeldeScore), label: 'Gem. score', grad: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20' },
          { icon: Trophy, value: String(stats.actieveChallenges), label: 'Actieve challenges', grad: 'from-indigo-500 to-purple-600', shadow: 'shadow-indigo-500/20' },
          { icon: ClipboardCheck, value: `${stats.surveyResponseRate}%`, label: 'Survey response', grad: 'from-purple-500 to-violet-600', shadow: 'shadow-purple-500/20' },
        ].map((stat, i) => (
          <div
            key={i}
            className="glass glass-strong rounded-2xl p-4 card-hover card-glow animate-fade-in-up"
            style={{ opacity: 0, animationDelay: `${(i + 2) * 100}ms`, animationFillMode: 'forwards' }}
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.grad} shadow-lg ${stat.shadow}`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900">{stat.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        className="animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '300ms', animationFillMode: 'forwards' }}
      >
        <Tabs defaultValue="overzicht">
          <TabsList>
            <TabsTrigger value="overzicht">Overzicht</TabsTrigger>
            <TabsTrigger value="medewerkers">Medewerkers ({stats.totaalMedewerkers})</TabsTrigger>
            <TabsTrigger value="surveys">Survey Resultaten</TabsTrigger>
          </TabsList>

          {/* Overzicht tab */}
          <TabsContent value="overzicht" className="mt-4">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Score distributie */}
              <div className="glass glass-strong rounded-2xl p-5 card-glow">
                <h3 className="text-base font-extrabold text-gray-900 mb-4">Score Distributie</h3>
                <div className="space-y-2.5">
                  {stats.scoreDistributie.map(d => (
                    <div key={d.range} className="flex items-center gap-3">
                      <span className="w-12 text-xs font-bold text-gray-500 text-right">{d.range}</span>
                      <div className="flex-1 h-7 overflow-hidden rounded-xl bg-gray-100/80">
                        <div
                          className="h-full rounded-xl progress-gradient transition-all duration-500"
                          style={{
                            width: `${(d.count / stats.totaalMedewerkers) * 100}%`,
                            minWidth: d.count > 0 ? '8px' : '0',
                          }}
                        />
                      </div>
                      <span className="w-6 text-xs font-extrabold text-gray-700">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Categorie populariteit */}
              <div className="glass glass-strong rounded-2xl p-5 card-glow">
                <h3 className="text-base font-extrabold text-gray-900 mb-4">Categorie Populariteit</h3>
                <div className="space-y-2.5">
                  {stats.categoriePopulariteit.map(c => (
                    <div key={c.categorie} className="flex items-center gap-3">
                      <span className="w-20 text-xs font-bold text-gray-500 text-right">{c.categorie}</span>
                      <div className="flex-1 h-7 overflow-hidden rounded-xl bg-gray-100/80">
                        <div
                          className="h-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                          style={{
                            width: `${(c.deelnames / maxBarValue) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="w-6 text-xs font-extrabold text-gray-700">{c.deelnames}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Maand trend */}
              <div className="glass glass-strong rounded-2xl p-5 lg:col-span-2 card-glow">
                <h3 className="text-base font-extrabold text-gray-900 mb-4">Score Trend (laatste 3 maanden)</h3>
                <div className="flex items-end gap-6 justify-center h-32">
                  {stats.maandTrend.map(m => (
                    <div key={m.maand} className="flex flex-col items-center gap-1">
                      <span className="text-xs font-extrabold text-emerald-600">{m.score}</span>
                      <div
                        className="w-16 rounded-t-xl bg-gradient-to-t from-emerald-600 to-teal-400 transition-all duration-500"
                        style={{
                          height: `${(m.score / 100) * 100}%`,
                          opacity: 0.7 + (m.score / 100) * 0.3,
                        }}
                      />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{m.maand}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Medewerkers tab */}
          <TabsContent value="medewerkers" className="mt-4">
            <div className="glass glass-strong rounded-2xl card-glow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left bg-white/30">
                      {([
                        ['naam', 'Naam'],
                        ['team', 'Team'],
                        ['score', 'Score'],
                        ['punten', 'Punten'],
                        ['streak', 'Streak'],
                        ['badges', 'Badges'],
                      ] as [SortKey, string][]).map(([key, label]) => (
                        <th key={key} className="px-4 py-3">
                          <button
                            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-gray-700 transition-colors"
                            onClick={() => handleSort(key)}
                          >
                            {label}
                            <ArrowUpDown className="h-3 w-3" />
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedMedewerkers.map((m, idx) => (
                      <tr key={idx} className="border-t border-gray-100/80 hover:bg-white/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-[10px] font-bold text-white">
                              {m.naam.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <span className="font-bold text-gray-900">{m.naam}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{m.team}</td>
                        <td className="px-4 py-3">
                          <span className={`font-bold ${m.score >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {m.score}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1 rounded-full bg-amber-50/80 px-2 py-0.5 ring-1 ring-amber-200/50">
                            <Star className="h-3 w-3 text-amber-500" />
                            <span className="text-xs font-bold text-amber-700">{m.punten}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1 rounded-full bg-orange-50/80 px-2 py-0.5 ring-1 ring-orange-200/50">
                            <Flame className="h-3 w-3 text-orange-500" />
                            <span className="text-xs font-bold text-orange-700">{m.streak}d</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50/80 px-2 py-0.5 ring-1 ring-emerald-200/50">
                            <Award className="h-3 w-3 text-emerald-500" />
                            <span className="text-xs font-bold text-emerald-700">{m.badges}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Survey Resultaten tab */}
          <TabsContent value="surveys" className="mt-4">
            <div className="glass glass-strong rounded-2xl p-5 card-glow">
              <h3 className="text-base font-extrabold text-gray-900 mb-1">Welzijns Check-in — Gemiddelde Resultaten</h3>
              <p className="mb-5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Gebaseerd op gesimuleerde data van {stats.totaalMedewerkers} medewerkers
              </p>
              <div className="space-y-4">
                {SURVEY_VRAGEN.map((vraag, idx) => {
                  // Gesimuleerde gemiddelden
                  const gemiddelden = [3.8, 3.2, 3.5, 4.1, 3.0, 3.4, 3.1, 3.9]
                  const gem = gemiddelden[idx]
                  const percentage = (gem / 5) * 100
                  return (
                    <div key={idx}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-700">{vraag}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{SURVEY_EMOJIS[Math.round(gem) - 1]}</span>
                          <span className="text-sm font-extrabold text-gray-900">{gem.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100/80">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            gem >= 3.5
                              ? 'progress-gradient'
                              : gem >= 2.5
                                ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                                : 'bg-gradient-to-r from-red-400 to-rose-500'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      {idx < SURVEY_VRAGEN.length - 1 && (
                        <div className="mt-4 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

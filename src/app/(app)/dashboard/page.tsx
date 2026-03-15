'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Flame, Star, Trophy, Award, CheckCircle2, Circle, ArrowRight, Activity, Sparkles,
} from 'lucide-react'
import { HABITS } from '../../_data/habits'
import { CHALLENGES } from '../../_data/challenges'
import {
  getUser, berekenGezondheidsScore, getScoreLabel, getTotalePunten, getLangestStreak,
  getActiveHabitIds, isHabitVoltooidVandaag, logHabit, getVandaag, getHabitsVandaag,
  getActieveChallenges, getVoltooideChallenges, getBadges, ALLE_BADGES, getDeelnames,
} from '../../_lib/vitality-store'

function ScoreRing({ score, size = 180 }: { score: number; size?: number }) {
  const { label, kleur } = getScoreLabel(score)
  const radius = (size - 20) / 2
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference

  return (
    <div className="relative flex items-center justify-center animate-scale-in" style={{ width: size, height: size }}>
      {/* Glow effect */}
      <div className="absolute inset-4 rounded-full opacity-20 blur-xl" style={{ backgroundColor: kleur }} />
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth="12" />
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={`url(#scoreGradient)`}
          strokeWidth="12" strokeDasharray={circumference} strokeDashoffset={circumference - progress}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }} />
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-extrabold" style={{ color: kleur }}>{score}</span>
        <span className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [, setTick] = useState(0)
  const refresh = () => setTick(t => t + 1)

  useEffect(() => {
    window.addEventListener('vitality-update', refresh)
    return () => window.removeEventListener('vitality-update', refresh)
  }, [])

  const user = getUser()
  if (!user) return null

  const score = berekenGezondheidsScore()
  const punten = getTotalePunten()
  const streak = getLangestStreak()
  const activeIds = getActiveHabitIds()
  const habitsVandaag = getHabitsVandaag()
  const actieveChallenges = getActieveChallenges()
  const voltooideChallenges = getVoltooideChallenges()
  const badges = getBadges()
  const vandaag = getVandaag()
  const activeHabits = HABITS.filter(h => activeIds.includes(h.id))

  const statCards = [
    { icon: Flame, value: streak, label: 'Dagen streak', gradient: 'from-red-500 to-orange-500', bg: 'bg-red-50/80', ring: 'ring-red-100' },
    { icon: Star, value: punten, label: 'Totale punten', gradient: 'from-amber-500 to-yellow-500', bg: 'bg-amber-50/80', ring: 'ring-amber-100' },
    { icon: Trophy, value: `${voltooideChallenges.length}/${getDeelnames().length}`, label: 'Challenges', gradient: 'from-indigo-500 to-purple-500', bg: 'bg-indigo-50/80', ring: 'ring-indigo-100' },
    { icon: Award, value: badges.length, label: 'Badges', gradient: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50/80', ring: 'ring-emerald-100' },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Welcome */}
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-extrabold text-gray-900">
          Hey, {user.naam.split(' ')[0]}! <span className="animate-float inline-block">👋</span>
        </h1>
        <p className="mt-1 text-gray-500">Hier is je vitaliteitsoverzicht van vandaag</p>
      </div>

      {/* Score + Stats Row */}
      <div className="mb-8 grid gap-6 lg:grid-cols-5">
        {/* Score Ring Card */}
        <div className="glass-strong card-glow flex flex-col items-center justify-center rounded-3xl p-6 lg:col-span-1">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Health Score</p>
          <ScoreRing score={score} />
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-4">
          {statCards.map((card, idx) => (
            <div
              key={card.label}
              className={`glass card-hover rounded-2xl p-5 ${card.ring} ring-1 animate-fade-in-up`}
              style={{ animationDelay: `${idx * 100}ms`, opacity: 0, animationFillMode: 'forwards' }}
            >
              <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} shadow-lg`}>
                <card.icon className="h-5 w-5 text-white" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900">{card.value}</p>
              <p className="text-xs font-medium text-gray-400">{card.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Check-in */}
        <div className="glass-strong card-glow rounded-3xl p-6 animate-fade-in-up delay-200" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">Daily Check-in</h2>
              <p className="text-xs text-gray-400">Vandaag</p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 ring-1 ring-emerald-200/50">
              <span className="text-xs font-bold text-emerald-700">{habitsVandaag.voltooid}/{habitsVandaag.total}</span>
            </div>
          </div>

          {/* Progress */}
          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-gray-100/80">
            <div className="h-full rounded-full progress-gradient transition-all duration-700"
              style={{ width: `${habitsVandaag.total > 0 ? (habitsVandaag.voltooid / habitsVandaag.total) * 100 : 0}%` }} />
          </div>

          <div className="space-y-1">
            {activeHabits.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-400">
                <Link href="/habits" className="font-semibold text-emerald-600 hover:underline">Activeer gewoontes →</Link>
              </p>
            ) : (
              activeHabits.map(habit => {
                const done = isHabitVoltooidVandaag(habit.id)
                return (
                  <button key={habit.id}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                      done ? 'bg-emerald-50/50' : 'hover:bg-white/80'
                    }`}
                    onClick={() => { logHabit(habit.id, vandaag); refresh() }}>
                    {done ? (
                      <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 shadow-sm">
                        <CheckCircle2 className="h-4 w-4 text-white" />
                      </div>
                    ) : (
                      <Circle className="h-6 w-6 text-gray-200" />
                    )}
                    <span className={`text-sm font-medium ${done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                      {habit.naam}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Active Challenges */}
        <div className="glass-strong card-glow rounded-3xl p-6 animate-fade-in-up delay-300" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Actieve Challenges</h2>
            <Link href="/challenges"
              className="flex items-center gap-1 text-xs font-semibold text-emerald-600 transition-colors hover:text-emerald-700">
              Bekijk alle <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {actieveChallenges.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <Trophy className="mb-3 h-10 w-10 text-gray-200" />
                <p className="text-sm text-gray-400">Nog geen actieve challenges</p>
                <Link href="/challenges"
                  className="mt-2 text-sm font-semibold text-emerald-600 hover:underline">Doe mee! →</Link>
              </div>
            ) : (
              actieveChallenges.slice(0, 3).map(deelname => {
                const challenge = CHALLENGES.find(c => c.id === deelname.challengeId)
                if (!challenge) return null
                const vol = deelname.voortgang.filter(Boolean).length
                const pct = Math.round((vol / challenge.duur) * 100)
                return (
                  <Link key={challenge.id} href={`/challenges/${challenge.id}`} className="block">
                    <div className="group rounded-2xl bg-white/60 p-4 ring-1 ring-black/5 transition-all hover:bg-white hover:shadow-md">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">{challenge.titel}</span>
                        <span className="text-xs font-bold text-emerald-600">{pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full progress-gradient transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1.5 text-[11px] text-gray-400">{vol}/{challenge.duur} dagen voltooid</p>
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>

        {/* Badges */}
        <div className="glass-strong card-glow rounded-3xl p-6 lg:col-span-2 animate-fade-in-up delay-400" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-bold text-gray-900">Badges</h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {ALLE_BADGES.map(badge => {
              const earned = badges.includes(badge.id)
              return (
                <div key={badge.id} title={badge.beschrijving}
                  className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 transition-all duration-300 ${
                    earned
                      ? 'bg-white shadow-sm ring-1 ring-black/5 card-hover'
                      : 'bg-gray-50/50 opacity-30 grayscale'
                  }`}>
                  <span className="text-2xl">{badge.emoji}</span>
                  <div>
                    <div className={`text-xs font-bold ${earned ? 'text-gray-900' : 'text-gray-400'}`}>{badge.naam}</div>
                    <div className="text-[10px] text-gray-400">{badge.beschrijving}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Tip */}
      <div className="mt-6 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 p-5 shadow-lg shadow-emerald-500/10 animate-fade-in-up delay-400" style={{ opacity: 0, animationFillMode: 'forwards' }}>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Tip van de dag</p>
            <p className="mt-0.5 text-sm text-emerald-100">
              Probeer tijdens je lunchpauze een korte wandeling te maken. Al 15 minuten buiten lopen verbetert je concentratie en stemming!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

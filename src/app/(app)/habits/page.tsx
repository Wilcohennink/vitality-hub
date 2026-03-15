'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  CheckCircle2, Circle, Flame, Plus, X, TrendingUp,
  Activity, Apple, Brain, Moon, Heart,
} from 'lucide-react'
import { HABITS } from '../../_data/habits'
import { CATEGORIE_CONFIG } from '../../_data/challenges'
import {
  getActiveHabitIds, toggleActiveHabit, isHabitVoltooidVandaag, logHabit,
  getVandaag, getStreakVoorHabit, getHabitLogsVoorWeek, getHabitLogs,
} from '../../_lib/vitality-store'

const CATEGORIE_ICONS: Record<string, React.ElementType> = {
  beweging: Activity, voeding: Apple, mentaal: Brain, slaap: Moon, sociaal: Heart,
}

const CATEGORIE_GRADIENTS: Record<string, string> = {
  beweging: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20',
  voeding: 'bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg shadow-orange-500/20',
  mentaal: 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20',
  slaap: 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20',
  sociaal: 'bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg shadow-pink-500/20',
}

const CATEGORIE_DOT_GRADIENTS: Record<string, string> = {
  beweging: 'bg-gradient-to-br from-emerald-400 to-teal-500',
  voeding: 'bg-gradient-to-br from-orange-400 to-amber-500',
  mentaal: 'bg-gradient-to-br from-indigo-400 to-purple-500',
  slaap: 'bg-gradient-to-br from-blue-400 to-indigo-500',
  sociaal: 'bg-gradient-to-br from-pink-400 to-rose-500',
}

const CATEGORIE_PILL: Record<string, string> = {
  beweging: 'bg-emerald-50/80 text-emerald-700 ring-1 ring-emerald-200/50',
  voeding: 'bg-orange-50/80 text-orange-700 ring-1 ring-orange-200/50',
  mentaal: 'bg-indigo-50/80 text-indigo-700 ring-1 ring-indigo-200/50',
  slaap: 'bg-blue-50/80 text-blue-700 ring-1 ring-blue-200/50',
  sociaal: 'bg-pink-50/80 text-pink-700 ring-1 ring-pink-200/50',
}

const WEEKDAGEN = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo']

export default function HabitsPage() {
  const [, setTick] = useState(0)
  const [showAdd, setShowAdd] = useState(false)
  const refresh = () => setTick(t => t + 1)

  useEffect(() => {
    window.addEventListener('vitality-update', refresh)
    return () => window.removeEventListener('vitality-update', refresh)
  }, [])

  const vandaag = getVandaag()
  const activeIds = getActiveHabitIds()
  const activeHabits = HABITS.filter(h => activeIds.includes(h.id))
  const inactiveHabits = HABITS.filter(h => !activeIds.includes(h.id))
  const allLogs = getHabitLogs()

  // Stats
  const langsteStreak = Math.max(...activeHabits.map(h => getStreakVoorHabit(h.id)), 0)
  const vandaagVoltooid = activeHabits.filter(h => isHabitVoltooidVandaag(h.id)).length
  const totaalCheckins = allLogs.length

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div
        className="mb-6 flex items-center justify-between animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
      >
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Gewoontes</h1>
          <p className="text-sm text-gray-500">Track je dagelijkse gewoontes en bouw streaks op</p>
        </div>
        <button
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all active:scale-[0.98] ${
            showAdd
              ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/30'
          }`}
          onClick={() => setShowAdd(!showAdd)}
        >
          {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAdd ? 'Sluiten' : 'Toevoegen'}
        </button>
      </div>

      {/* Stats */}
      <div
        className="mb-6 grid grid-cols-3 gap-4 animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '100ms', animationFillMode: 'forwards' }}
      >
        <div className="glass glass-strong rounded-2xl p-4 text-center card-hover card-glow">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-orange-600 shadow-lg shadow-red-500/20">
            <Flame className="h-5 w-5 text-white" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">{langsteStreak}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Langste streak</p>
        </div>
        <div className="glass glass-strong rounded-2xl p-4 text-center card-hover card-glow">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="h-5 w-5 text-white" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">{vandaagVoltooid}/{activeHabits.length}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Vandaag</p>
        </div>
        <div className="glass glass-strong rounded-2xl p-4 text-center card-hover card-glow">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">{totaalCheckins}</p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Totaal check-ins</p>
        </div>
      </div>

      {/* Habit toevoegen panel */}
      {showAdd && (
        <div
          className="glass glass-strong rounded-2xl p-5 mb-6 card-glow animate-fade-in-up"
          style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
        >
          <h2 className="text-base font-extrabold text-gray-900 mb-3">Gewoonte toevoegen</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {inactiveHabits.map(habit => {
              const Icon = CATEGORIE_ICONS[habit.categorie] || Activity
              const iconGrad = CATEGORIE_GRADIENTS[habit.categorie] || CATEGORIE_GRADIENTS.beweging
              return (
                <button
                  key={habit.id}
                  className="flex items-center gap-3 rounded-xl p-3 text-left transition-all hover:bg-white/60 glass card-hover"
                  onClick={() => { toggleActiveHabit(habit.id); refresh() }}
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconGrad}`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-gray-900">{habit.naam}</div>
                    <div className="text-xs text-gray-500">{habit.beschrijving}</div>
                  </div>
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200/50">
                    <Plus className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                </button>
              )
            })}
            {inactiveHabits.length === 0 && (
              <p className="col-span-2 py-4 text-center text-sm text-gray-400">Alle gewoontes zijn al actief!</p>
            )}
          </div>
        </div>
      )}

      {/* Weekoverzicht */}
      <div
        className="glass glass-strong rounded-2xl p-5 mb-6 card-glow animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '200ms', animationFillMode: 'forwards' }}
      >
        <h2 className="text-base font-extrabold text-gray-900 mb-3">Weekoverzicht</h2>

        {/* Weekdagen header */}
        <div className="grid gap-1" style={{ gridTemplateColumns: '1fr repeat(7, 36px) 60px' }}>
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 py-1">Gewoonte</div>
          {WEEKDAGEN.map(d => (
            <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-gray-400 py-1">{d}</div>
          ))}
          <div className="text-center text-[10px] font-bold uppercase tracking-wider text-gray-400 py-1">Streak</div>
        </div>

        <div className="my-2 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

        {/* Habits */}
        {activeHabits.map(habit => {
          const weekData = getHabitLogsVoorWeek(habit.id)
          const streak = getStreakVoorHabit(habit.id)
          const done = isHabitVoltooidVandaag(habit.id)
          const dotGrad = CATEGORIE_DOT_GRADIENTS[habit.categorie] || CATEGORIE_DOT_GRADIENTS.beweging

          return (
            <div
              key={habit.id}
              className="grid items-center gap-1 py-1.5"
              style={{ gridTemplateColumns: '1fr repeat(7, 36px) 60px' }}
            >
              <button
                className="flex items-center gap-2 text-left group"
                onClick={() => { logHabit(habit.id, vandaag); refresh() }}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-gray-300 group-hover:text-emerald-400 transition-colors" />
                )}
                <span className={`text-sm truncate ${done ? 'text-gray-400 line-through' : 'text-gray-700 font-medium'}`}>
                  {habit.naam}
                </span>
              </button>
              {weekData.map((dag, i) => (
                <div key={i} className="flex justify-center">
                  <div
                    className={`h-5 w-5 rounded-full transition-all ${
                      dag ? `${dotGrad} shadow-sm` : 'bg-gray-100/80'
                    }`}
                  />
                </div>
              ))}
              <div className="flex items-center justify-center gap-1">
                {streak > 0 && <Flame className="h-3 w-3 text-orange-500" />}
                <span className={`text-xs font-bold ${streak > 0 ? 'text-gray-900' : 'text-gray-400'}`}>
                  {streak}d
                </span>
              </div>
            </div>
          )
        })}

        {activeHabits.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">
            Nog geen gewoontes actief. Klik op &quot;Toevoegen&quot; om te beginnen.
          </p>
        )}
      </div>

      {/* Actieve habits beheren */}
      {activeHabits.length > 0 && (
        <div
          className="glass glass-strong rounded-2xl p-5 card-glow animate-fade-in-up"
          style={{ opacity: 0, animationDelay: '300ms', animationFillMode: 'forwards' }}
        >
          <h2 className="text-base font-extrabold text-gray-900 mb-3">Actieve gewoontes beheren</h2>
          <div className="space-y-1">
            {activeHabits.map(habit => {
              const config = CATEGORIE_CONFIG[habit.categorie]
              const pillClass = CATEGORIE_PILL[habit.categorie] || CATEGORIE_PILL.beweging
              return (
                <div key={habit.id} className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-white/60 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${pillClass}`}>
                      {config.label}
                    </span>
                    <span className="text-sm text-gray-700">{habit.naam}</span>
                  </div>
                  <button
                    className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                    onClick={() => { toggleActiveHabit(habit.id); refresh() }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

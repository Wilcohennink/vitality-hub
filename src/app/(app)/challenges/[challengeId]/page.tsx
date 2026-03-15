'use client'

import React, { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, CheckCircle2, Clock, Zap, Users, Trophy, Activity, Apple, Brain, Moon, Heart,
} from 'lucide-react'
import { CHALLENGES, CATEGORIE_CONFIG } from '../../../_data/challenges'
import {
  getDeelnames, neemDeel, logChallengeDay, isDagVoltooid,
} from '../../../_lib/vitality-store'

const CATEGORIE_ICONS: Record<string, React.ElementType> = {
  beweging: Activity, voeding: Apple, mentaal: Brain, slaap: Moon, sociaal: Heart,
}

// Gesimuleerde deelnemers
const SIM_DEELNEMERS = [
  'Lisa V.', 'Mark B.', 'Sophie J.', 'Tom V.', 'Emma S.', 'Daan M.', 'Julia B.', 'Lars P.',
]

// Gradient mapping per categorie
const CATEGORIE_GRADIENTS: Record<string, { icon: string; pill: string; dot: string; dotDone: string; dotMissed: string }> = {
  beweging: {
    icon: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20',
    pill: 'bg-emerald-50/80 text-emerald-700 ring-1 ring-emerald-200/50',
    dot: 'bg-gradient-to-br from-emerald-400 to-teal-500',
    dotDone: 'bg-gradient-to-br from-emerald-400 to-teal-500',
    dotMissed: 'bg-gradient-to-br from-red-300 to-red-400',
  },
  voeding: {
    icon: 'bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg shadow-orange-500/20',
    pill: 'bg-orange-50/80 text-orange-700 ring-1 ring-orange-200/50',
    dot: 'bg-gradient-to-br from-orange-400 to-amber-500',
    dotDone: 'bg-gradient-to-br from-orange-400 to-amber-500',
    dotMissed: 'bg-gradient-to-br from-red-300 to-red-400',
  },
  mentaal: {
    icon: 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20',
    pill: 'bg-indigo-50/80 text-indigo-700 ring-1 ring-indigo-200/50',
    dot: 'bg-gradient-to-br from-indigo-400 to-purple-500',
    dotDone: 'bg-gradient-to-br from-indigo-400 to-purple-500',
    dotMissed: 'bg-gradient-to-br from-red-300 to-red-400',
  },
  slaap: {
    icon: 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20',
    pill: 'bg-blue-50/80 text-blue-700 ring-1 ring-blue-200/50',
    dot: 'bg-gradient-to-br from-blue-400 to-indigo-500',
    dotDone: 'bg-gradient-to-br from-blue-400 to-indigo-500',
    dotMissed: 'bg-gradient-to-br from-red-300 to-red-400',
  },
  sociaal: {
    icon: 'bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg shadow-pink-500/20',
    pill: 'bg-pink-50/80 text-pink-700 ring-1 ring-pink-200/50',
    dot: 'bg-gradient-to-br from-pink-400 to-rose-500',
    dotDone: 'bg-gradient-to-br from-pink-400 to-rose-500',
    dotMissed: 'bg-gradient-to-br from-red-300 to-red-400',
  },
}

export default function ChallengeDetailPage({ params }: { params: Promise<{ challengeId: string }> }) {
  const { challengeId } = use(params)
  const router = useRouter()
  const [, setTick] = useState(0)
  const refresh = () => setTick(t => t + 1)

  useEffect(() => {
    window.addEventListener('vitality-update', refresh)
    return () => window.removeEventListener('vitality-update', refresh)
  }, [])

  const challenge = CHALLENGES.find(c => c.id === challengeId)
  if (!challenge) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-gray-500">Challenge niet gevonden</p>
        <Link href="/challenges">
          <Button variant="outline" className="mt-4 rounded-xl">Terug naar challenges</Button>
        </Link>
      </div>
    )
  }

  const config = CATEGORIE_CONFIG[challenge.categorie]
  const gradient = CATEGORIE_GRADIENTS[challenge.categorie] || CATEGORIE_GRADIENTS.beweging
  const Icon = CATEGORIE_ICONS[challenge.categorie] || Activity
  const deelnames = getDeelnames()
  const deelname = deelnames.find(d => d.challengeId === challenge.id)
  const isDeelnemer = !!deelname
  const vandaagVoltooid = isDagVoltooid(challenge.id)

  // Kalender data
  const voltooideDagen = deelname?.voortgang.filter(Boolean).length || 0
  const percentage = Math.round((voltooideDagen / challenge.duur) * 100)

  const handleDoeMee = () => {
    neemDeel(challenge.id)
    refresh()
  }

  const handleVandaag = () => {
    logChallengeDay(challenge.id)
    refresh()
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <Link href="/challenges" className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-emerald-600 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Terug naar challenges
      </Link>

      {/* Header */}
      <div
        className="mb-6 flex items-start gap-4 animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
      >
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${gradient.icon}`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{challenge.titel}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${gradient.pill}`}>
              {config.label}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-gray-50/80 px-3 py-1.5 text-xs text-gray-500 ring-1 ring-gray-200/50">
              <Clock className="h-3 w-3" /> {challenge.duur} dagen
            </span>
            <span className="flex items-center gap-1 rounded-full bg-amber-50/80 px-3 py-1.5 text-xs text-amber-700 ring-1 ring-amber-200/50">
              <Zap className="h-3 w-3" /> {challenge.punten} punten
            </span>
            <span className="flex items-center gap-1 rounded-full bg-blue-50/80 px-3 py-1.5 text-xs text-blue-700 ring-1 ring-blue-200/50">
              <Users className="h-3 w-3" /> {challenge.deelnemers} deelnemers
            </span>
          </div>
        </div>
      </div>

      {/* Beschrijving */}
      <div
        className="glass glass-strong rounded-2xl p-5 mb-6 card-hover card-glow animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '100ms', animationFillMode: 'forwards' }}
      >
        <p className="text-sm text-gray-700 leading-relaxed">{challenge.beschrijving}</p>
        <div className="mt-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 p-3 ring-1 ring-emerald-100/50">
          <p className="text-sm font-medium text-emerald-700">
            Dagelijkse actie: {challenge.dagelijkseActie}
          </p>
        </div>
      </div>

      {isDeelnemer ? (
        <>
          {/* Voortgang */}
          <div
            className="glass glass-strong rounded-2xl p-5 mb-6 card-glow animate-fade-in-up"
            style={{ opacity: 0, animationDelay: '200ms', animationFillMode: 'forwards' }}
          >
            <h2 className="text-base font-extrabold text-gray-900 mb-4">Voortgang</h2>
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-gray-500">{voltooideDagen} van {challenge.duur} dagen</span>
              <span className="font-extrabold text-emerald-600">{percentage}%</span>
            </div>
            <div className="mb-5 h-3 w-full overflow-hidden rounded-full bg-gray-100/80">
              <div
                className="progress-gradient h-full rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>

            {/* Kalender grid */}
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: challenge.duur }).map((_, i) => {
                const done = deelname?.voortgang[i] === true
                const isVandaag = i === (deelname?.voortgang.length || 0) - (vandaagVoltooid ? 1 : 0) ||
                  (!vandaagVoltooid && i === (deelname?.voortgang.length || 0))
                const isPast = i < (deelname?.voortgang.length || 0)
                return (
                  <div
                    key={i}
                    className={`flex h-10 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                      isVandaag ? 'ring-2 ring-emerald-500 shadow-md shadow-emerald-500/20' : ''
                    } ${
                      done
                        ? `${gradient.dotDone} text-white shadow-sm`
                        : isPast
                          ? `${gradient.dotMissed} text-white/80 shadow-sm`
                          : 'bg-gray-100/80 text-gray-400'
                    }`}
                  >
                    {done ? '✓' : `D${i + 1}`}
                  </div>
                )
              })}
            </div>

            {/* Vandaag knop */}
            {!deelname?.voltooid && (
              <div className="mt-5">
                {vandaagVoltooid ? (
                  <button
                    className="w-full rounded-xl bg-gray-200 py-3 text-sm font-bold text-gray-500 cursor-default"
                    onClick={handleVandaag}
                  >
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" /> Vandaag voltooid
                    </span>
                  </button>
                ) : (
                  <button
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.98]"
                    onClick={handleVandaag}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Trophy className="h-4 w-4" /> Markeer vandaag als voltooid
                    </span>
                  </button>
                )}
              </div>
            )}

            {deelname?.voltooid && (
              <div className="mt-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 p-5 text-center ring-1 ring-emerald-100/50">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <p className="font-extrabold text-emerald-800">Challenge voltooid!</p>
                <p className="text-sm text-gray-500 mt-1">Je hebt {challenge.punten} punten verdiend</p>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Doe mee */
        <div
          className="glass glass-strong rounded-2xl p-8 mb-6 text-center card-glow animate-fade-in-up"
          style={{ opacity: 0, animationDelay: '200ms', animationFillMode: 'forwards' }}
        >
          <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${gradient.icon}`}>
            <Trophy className="h-8 w-8 text-white" />
          </div>
          <h3 className="mb-2 text-lg font-extrabold text-gray-900">Klaar voor de uitdaging?</h3>
          <p className="mb-5 text-sm text-gray-500">
            Doe mee en verdien {challenge.punten} punten in {challenge.duur} dagen
          </p>
          <button
            className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.98]"
            onClick={handleDoeMee}
          >
            <span className="inline-flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Doe mee aan deze challenge
            </span>
          </button>
        </div>
      )}

      {/* Deelnemers */}
      <div
        className="glass glass-strong rounded-2xl p-5 card-glow animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '300ms', animationFillMode: 'forwards' }}
      >
        <h2 className="text-base font-extrabold text-gray-900 mb-4">Deelnemers ({challenge.deelnemers})</h2>
        <div className="flex flex-wrap gap-2">
          {SIM_DEELNEMERS.slice(0, Math.min(8, challenge.deelnemers)).map(naam => (
            <div key={naam} className="flex items-center gap-2 rounded-full bg-gray-50/80 px-3 py-1.5 ring-1 ring-gray-200/50">
              <div className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white ${gradient.icon.split(' shadow')[0]}`}>
                {naam.split(' ').map(n => n[0]).join('')}
              </div>
              <span className="text-xs text-gray-600">{naam}</span>
            </div>
          ))}
          {challenge.deelnemers > 8 && (
            <div className="flex items-center rounded-full bg-gray-50/80 px-3 py-1.5 text-xs text-gray-400 ring-1 ring-gray-200/50">
              +{challenge.deelnemers - 8} meer
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

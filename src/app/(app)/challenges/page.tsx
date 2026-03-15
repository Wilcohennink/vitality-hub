'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Trophy, Clock, Users, Zap, ArrowRight, CheckCircle2, Activity, Apple, Brain, Moon, Heart,
} from 'lucide-react'
import { CHALLENGES, CATEGORIE_CONFIG, type ChallengeCategorie } from '../../_data/challenges'
import { getDeelnames, neemDeel, getActieveChallenges, getVoltooideChallenges } from '../../_lib/vitality-store'

const CATEGORIE_ICONS: Record<string, React.ElementType> = {
  beweging: Activity, voeding: Apple, mentaal: Brain, slaap: Moon, sociaal: Heart,
}

const MOEILIJKHEID_CONFIG: Record<string, { gradient: string }> = {
  makkelijk: { gradient: 'from-emerald-500 to-teal-500' },
  gemiddeld: { gradient: 'from-amber-500 to-orange-500' },
  uitdagend: { gradient: 'from-red-500 to-rose-500' },
}

export default function ChallengesPage() {
  const [, setTick] = useState(0)
  const [filter, setFilter] = useState<ChallengeCategorie | 'alle'>('alle')
  const refresh = () => setTick(t => t + 1)

  useEffect(() => {
    window.addEventListener('vitality-update', refresh)
    return () => window.removeEventListener('vitality-update', refresh)
  }, [])

  const deelnames = getDeelnames()
  const actief = getActieveChallenges()
  const voltooid = getVoltooideChallenges()
  const deelnameIds = new Set(deelnames.map(d => d.challengeId))
  const beschikbaar = CHALLENGES.filter(c => !deelnameIds.has(c.id))

  const filterChallenges = (list: typeof CHALLENGES) => filter === 'alle' ? list : list.filter(c => c.categorie === filter)

  const renderCard = (challenge: typeof CHALLENGES[0], status: 'beschikbaar' | 'actief' | 'voltooid') => {
    const config = CATEGORIE_CONFIG[challenge.categorie]
    const Icon = CATEGORIE_ICONS[challenge.categorie] || Activity
    const moeilijk = MOEILIJKHEID_CONFIG[challenge.moeilijkheid]
    const deelname = deelnames.find(d => d.challengeId === challenge.id)
    const vol = deelname?.voortgang.filter(Boolean).length || 0
    const pct = Math.round((vol / challenge.duur) * 100)

    return (
      <div key={challenge.id}
        className="glass card-hover card-glow group overflow-hidden rounded-2xl p-5 animate-fade-in-up"
        style={{ animationFillMode: 'forwards' }}>
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${
            challenge.categorie === 'beweging' ? 'from-emerald-500 to-teal-500' :
            challenge.categorie === 'voeding' ? 'from-amber-500 to-orange-500' :
            challenge.categorie === 'mentaal' ? 'from-indigo-500 to-purple-500' :
            challenge.categorie === 'slaap' ? 'from-violet-500 to-purple-500' :
            'from-pink-500 to-rose-500'
          } shadow-lg`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-bold text-gray-900 group-hover:text-emerald-700 transition-colors">{challenge.titel}</h3>
              {status === 'voltooid' && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 shadow-sm">
                  <CheckCircle2 className="h-4 w-4 text-white" />
                </div>
              )}
            </div>
            <p className="mt-1 text-xs text-gray-500 line-clamp-2 leading-relaxed">{challenge.beschrijving}</p>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: config.bg, color: config.kleur }}>{config.label}</span>
              <span className={`rounded-full bg-gradient-to-r ${moeilijk.gradient} px-2.5 py-0.5 text-[10px] font-bold text-white`}>
                {challenge.moeilijkheid}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-gray-400"><Clock className="h-3 w-3" />{challenge.duur}d</span>
              <span className="flex items-center gap-1 text-[11px] text-gray-400"><Zap className="h-3 w-3" />{challenge.punten}pt</span>
              <span className="flex items-center gap-1 text-[11px] text-gray-400"><Users className="h-3 w-3" />{challenge.deelnemers}</span>
            </div>

            {status === 'actief' && (
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="text-gray-400">{vol}/{challenge.duur} dagen</span>
                  <span className="font-bold text-emerald-600">{pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full progress-gradient transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}

            <div className="mt-3">
              {status === 'beschikbaar' && (
                <button
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:shadow-lg hover:brightness-105"
                  onClick={(e) => { e.preventDefault(); neemDeel(challenge.id); refresh() }}>
                  <Trophy className="h-3.5 w-3.5" /> Doe mee
                </button>
              )}
              {status === 'actief' && (
                <Link href={`/challenges/${challenge.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors">
                  Bekijk voortgang <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const categorieFilters = [
    { id: 'alle' as const, label: 'Alle' },
    ...Object.entries(CATEGORIE_CONFIG).map(([id, c]) => ({ id: id as ChallengeCategorie, label: c.label })),
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-extrabold text-gray-900">Challenges</h1>
        <p className="mt-1 text-gray-500">Doe mee aan uitdagingen en verdien punten</p>
      </div>

      {/* Category filter pills */}
      <div className="mb-6 flex flex-wrap gap-2 animate-fade-in-up delay-100" style={{ opacity: 0, animationFillMode: 'forwards' }}>
        {categorieFilters.map(c => (
          <button key={c.id} onClick={() => setFilter(c.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 ${
              filter === c.id
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                : 'bg-white/70 text-gray-500 ring-1 ring-black/5 hover:bg-white hover:text-gray-900'
            }`}>
            {c.label}
          </button>
        ))}
      </div>

      <Tabs defaultValue="beschikbaar">
        <TabsList className="mb-6 bg-white/50 rounded-xl p-1">
          <TabsTrigger value="beschikbaar" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Beschikbaar ({filterChallenges(beschikbaar).length})
          </TabsTrigger>
          <TabsTrigger value="actief" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Mijn Challenges ({filterChallenges(CHALLENGES.filter(c => actief.some(a => a.challengeId === c.id))).length})
          </TabsTrigger>
          <TabsTrigger value="voltooid" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Voltooid ({filterChallenges(CHALLENGES.filter(c => voltooid.some(v => v.challengeId === c.id))).length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="beschikbaar">
          <div className="grid gap-4 sm:grid-cols-2">
            {filterChallenges(beschikbaar).map(c => renderCard(c, 'beschikbaar'))}
          </div>
          {filterChallenges(beschikbaar).length === 0 && (
            <p className="py-12 text-center text-gray-400">Geen beschikbare challenges in deze categorie</p>
          )}
        </TabsContent>
        <TabsContent value="actief">
          <div className="grid gap-4 sm:grid-cols-2">
            {filterChallenges(CHALLENGES.filter(c => actief.some(a => a.challengeId === c.id))).map(c => renderCard(c, 'actief'))}
          </div>
          {actief.length === 0 && <p className="py-12 text-center text-gray-400">Je doet nog niet mee aan challenges</p>}
        </TabsContent>
        <TabsContent value="voltooid">
          <div className="grid gap-4 sm:grid-cols-2">
            {filterChallenges(CHALLENGES.filter(c => voltooid.some(v => v.challengeId === c.id))).map(c => renderCard(c, 'voltooid'))}
          </div>
          {voltooid.length === 0 && <p className="py-12 text-center text-gray-400">Nog geen challenges voltooid</p>}
        </TabsContent>
      </Tabs>
    </div>
  )
}

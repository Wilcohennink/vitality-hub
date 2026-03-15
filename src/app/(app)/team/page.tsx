'use client'

import React, { useState, useEffect } from 'react'
import {
  Trophy, Star, Flame, Award, Medal, Users,
} from 'lucide-react'
import { getUser, getTeamStats } from '../../_lib/vitality-store'

const PODIUM_GRADIENTS = [
  'bg-gradient-to-br from-amber-400 to-yellow-600',   // goud
  'bg-gradient-to-br from-gray-300 to-gray-500',      // zilver
  'bg-gradient-to-br from-orange-400 to-amber-700',   // brons
]
const PODIUM_BG_GRADIENTS = [
  'bg-gradient-to-t from-amber-100/80 to-amber-50/40',
  'bg-gradient-to-t from-gray-100/80 to-gray-50/40',
  'bg-gradient-to-t from-orange-100/80 to-amber-50/40',
]
const PODIUM_TEXT = ['text-amber-600', 'text-gray-500', 'text-orange-700']

export default function TeamPage() {
  const [, setTick] = useState(0)
  const refresh = () => setTick(t => t + 1)

  useEffect(() => {
    window.addEventListener('vitality-update', refresh)
    return () => window.removeEventListener('vitality-update', refresh)
  }, [])

  const user = getUser()
  const { teams, individueel } = getTeamStats()

  if (!user) return null

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div
        className="mb-6 animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
      >
        <h1 className="text-2xl font-extrabold text-gray-900">Team & Leaderboard</h1>
        <p className="text-sm text-gray-500">Bekijk hoe jouw team presteert</p>
      </div>

      {/* Team Podium */}
      <div
        className="glass glass-strong rounded-2xl p-5 mb-6 card-glow animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '100ms', animationFillMode: 'forwards' }}
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold text-gray-900 mb-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 shadow-lg shadow-amber-500/20">
            <Trophy className="h-4 w-4 text-white" />
          </div>
          Team Ranking
        </h2>

        {/* Podium visual */}
        <div className="mb-6 flex items-end justify-center gap-4">
          {teams.slice(0, 3).map((team, idx) => {
            const heights = [120, 100, 80]
            const isUserTeam = team.naam === user.team
            return (
              <div key={team.naam} className="flex flex-col items-center">
                <div className={`mb-2 text-center ${isUserTeam ? 'font-bold' : ''}`}>
                  <div className={`mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-full ${PODIUM_GRADIENTS[idx]} shadow-md`}>
                    <Medal className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-sm font-bold text-gray-900">{team.naam}</p>
                  {isUserTeam && (
                    <span className="inline-block mt-0.5 rounded-full bg-emerald-50/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200/50">
                      Jouw team
                    </span>
                  )}
                </div>
                <div
                  className={`flex w-24 flex-col items-center justify-end rounded-t-2xl p-3 ${PODIUM_BG_GRADIENTS[idx]} ring-1 ring-white/50`}
                  style={{ height: heights[idx] }}
                >
                  <p className={`text-lg font-extrabold ${PODIUM_TEXT[idx]}`}>#{idx + 1}</p>
                  <p className="text-xs text-gray-500 font-medium">{team.totalePunten} pt</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Team tabel */}
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">#</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Team</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Gem. Score</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Punten</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Leden</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team, idx) => {
                const isUserTeam = team.naam === user.team
                return (
                  <tr
                    key={team.naam}
                    className={`border-t border-gray-100/80 ${isUserTeam ? 'bg-emerald-50/50' : 'hover:bg-white/50'} transition-colors`}
                  >
                    <td className="py-3 font-extrabold text-gray-400">{idx + 1}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{team.naam}</span>
                        {isUserTeam && (
                          <span className="rounded-full bg-emerald-50/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200/50">
                            Jij
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <span className={`font-bold ${team.gemScore >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {team.gemScore}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold text-gray-900">{team.totalePunten}</td>
                    <td className="py-3 text-right text-gray-500">{team.leden}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individueel Leaderboard */}
      <div
        className="glass glass-strong rounded-2xl p-5 card-glow animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '200ms', animationFillMode: 'forwards' }}
      >
        <h2 className="flex items-center gap-2 text-base font-extrabold text-gray-900 mb-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <Users className="h-4 w-4 text-white" />
          </div>
          Individueel Leaderboard
        </h2>
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">#</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Naam</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Team</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Score</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Punten</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Streak</th>
                <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Badges</th>
              </tr>
            </thead>
            <tbody>
              {individueel.map((persoon, idx) => {
                const isUser = persoon.naam.includes('(jij)')
                return (
                  <tr
                    key={persoon.naam}
                    className={`border-t border-gray-100/80 ${isUser ? 'bg-emerald-50/50' : 'hover:bg-white/50'} transition-colors`}
                  >
                    <td className="py-3">
                      {idx < 3 ? (
                        <div className={`flex h-6 w-6 items-center justify-center rounded-full ${PODIUM_GRADIENTS[idx]} shadow-sm`}>
                          <span className="text-[10px] font-bold text-white">{idx + 1}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 font-bold">{idx + 1}</span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                            isUser ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-indigo-500 to-purple-600'
                          }`}
                        >
                          {persoon.naam.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <span className={`font-bold ${isUser ? 'text-emerald-700' : 'text-gray-900'}`}>
                          {persoon.naam}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-gray-500">{persoon.team}</td>
                    <td className="py-3 text-right">
                      <span className={`font-bold ${persoon.score >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {persoon.score}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1 rounded-full bg-amber-50/80 px-2 py-0.5 ring-1 ring-amber-200/50">
                        <Star className="h-3 w-3 text-amber-500" />
                        <span className="font-bold text-amber-700 text-xs">{persoon.punten}</span>
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      {persoon.streak > 0 ? (
                        <div className="inline-flex items-center gap-1 rounded-full bg-orange-50/80 px-2 py-0.5 ring-1 ring-orange-200/50">
                          <Flame className="h-3 w-3 text-orange-500" />
                          <span className="text-xs font-bold text-orange-700">{persoon.streak}d</span>
                        </div>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50/80 px-2 py-0.5 ring-1 ring-emerald-200/50">
                        <Award className="h-3 w-3 text-emerald-500" />
                        <span className="text-xs font-bold text-emerald-700">{persoon.badges}</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

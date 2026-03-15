'use client'

import React, { useState, useEffect } from 'react'
import {
  ClipboardCheck, ChevronRight, ChevronLeft, CheckCircle2, Clock, Star,
} from 'lucide-react'
import {
  SURVEY_VRAGEN, SURVEY_EMOJIS, saveSurveyResponse, getSurveyResponses, kanSurveyInvullen,
} from '../../_lib/vitality-store'

type SurveyState = 'intro' | 'bezig' | 'klaar' | 'wachten'

export default function SurveysPage() {
  const [state, setState] = useState<SurveyState>('intro')
  const [huidigeVraag, setHuidigeVraag] = useState(0)
  const [antwoorden, setAntwoorden] = useState<number[]>(new Array(SURVEY_VRAGEN.length).fill(0))
  const [, setTick] = useState(0)
  const refresh = () => setTick(t => t + 1)

  useEffect(() => {
    if (!kanSurveyInvullen()) {
      setState('wachten')
    }
    window.addEventListener('vitality-update', refresh)
    return () => window.removeEventListener('vitality-update', refresh)
  }, [])

  const responses = getSurveyResponses()

  const handleAntwoord = (waarde: number) => {
    const nieuw = [...antwoorden]
    nieuw[huidigeVraag] = waarde
    setAntwoorden(nieuw)
  }

  const handleVolgende = () => {
    if (huidigeVraag < SURVEY_VRAGEN.length - 1) {
      setHuidigeVraag(huidigeVraag + 1)
    } else {
      saveSurveyResponse(antwoorden)
      setState('klaar')
    }
  }

  const handleVorige = () => {
    if (huidigeVraag > 0) setHuidigeVraag(huidigeVraag - 1)
  }

  const progress = ((huidigeVraag + 1) / SURVEY_VRAGEN.length) * 100

  // Wachten
  if (state === 'wachten') {
    const laatste = responses[responses.length - 1]
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div
          className="glass glass-strong rounded-3xl p-8 text-center card-glow animate-fade-in-up"
          style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-gray-200 to-gray-400">
            <Clock className="h-8 w-8 text-white" />
          </div>
          <h2 className="mb-2 text-xl font-extrabold text-gray-900">Even geduld</h2>
          <p className="mb-4 text-sm text-gray-500">
            Je hebt de enquete al ingevuld op {new Date(laatste.datum).toLocaleDateString('nl-NL', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}. Je kunt de enquete over 2 weken opnieuw invullen.
          </p>
          {/* Laatste resultaten */}
          <div className="mt-6 text-left">
            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">Je laatste antwoorden</h3>
            <div className="space-y-2">
              {SURVEY_VRAGEN.map((vraag, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-xl glass px-4 py-2.5">
                  <span className="text-xs text-gray-600 flex-1">{vraag}</span>
                  <span className="text-xl ml-2">{SURVEY_EMOJIS[(laatste.antwoorden[idx] || 1) - 1]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Klaar
  if (state === 'klaar') {
    const gem = Math.round((antwoorden.reduce((a, b) => a + b, 0) / antwoorden.length) * 10) / 10
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div
          className="glass glass-strong rounded-3xl p-8 text-center card-glow animate-fade-in-up"
          style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
            <CheckCircle2 className="h-8 w-8 text-white" />
          </div>
          <h2 className="mb-2 text-2xl font-extrabold text-gray-900">Bedankt!</h2>
          <p className="mb-3 text-sm text-gray-500">
            Je hebt de welzijns check-in voltooid
          </p>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50/80 px-4 py-1.5 ring-1 ring-amber-200/50 mb-6">
            <Star className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-sm font-bold text-amber-700">+25 punten verdiend</span>
          </div>

          <div className="mx-auto max-w-sm rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 p-4 ring-1 ring-emerald-100/50">
            <p className="text-sm font-bold text-emerald-700">
              Gemiddelde score: {gem}/5 {SURVEY_EMOJIS[Math.min(4, Math.round(gem) - 1)]}
            </p>
          </div>

          <div className="mt-6 text-left">
            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">Jouw antwoorden</h3>
            <div className="space-y-2">
              {SURVEY_VRAGEN.map((vraag, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-xl glass px-4 py-2.5">
                  <span className="text-xs text-gray-600 flex-1">{vraag}</span>
                  <span className="text-xl ml-2">{SURVEY_EMOJIS[antwoorden[idx] - 1]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Intro
  if (state === 'intro') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div
          className="glass glass-strong rounded-3xl p-8 text-center card-glow animate-fade-in-up"
          style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <ClipboardCheck className="h-8 w-8 text-white" />
          </div>
          <h2 className="mb-2 text-2xl font-extrabold text-gray-900">Welzijns Check-in</h2>
          <p className="mb-1 text-sm text-gray-500">
            8 korte vragen over je welzijn — duurt slechts 2 minuten
          </p>
          <p className="mb-6 text-xs text-gray-400">
            Je antwoorden zijn anoniem en worden alleen gebruikt voor algemene inzichten
          </p>

          <div className="mb-6 grid grid-cols-2 gap-3 text-left">
            {[
              { icon: '8', label: '8 vragen', sub: 'Over gezondheid en welzijn', grad: 'from-emerald-500 to-teal-600' },
              { icon: '2', label: '2 minuten', sub: 'Snel en eenvoudig', grad: 'from-blue-500 to-indigo-600' },
              { icon: '!', label: 'Anoniem', sub: 'Privacy gegarandeerd', grad: 'from-purple-500 to-indigo-600' },
              { icon: '*', label: '25 punten', sub: 'Na het invullen', grad: 'from-amber-500 to-orange-600' },
            ].map((item, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-4 card-hover animate-fade-in-up"
                style={{ opacity: 0, animationDelay: `${(i + 1) * 100}ms`, animationFillMode: 'forwards' }}
              >
                <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${item.grad} shadow-md`}>
                  <span className="text-xs font-bold text-white">{item.icon}</span>
                </div>
                <p className="text-sm font-bold text-gray-900">{item.label}</p>
                <p className="text-xs text-gray-500">{item.sub}</p>
              </div>
            ))}
          </div>

          <button
            className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-[0.98]"
            onClick={() => setState('bezig')}
          >
            <span className="inline-flex items-center gap-1.5">
              Start Check-in <ChevronRight className="h-4 w-4" />
            </span>
          </button>

          {responses.length > 0 && (
            <p className="mt-4 text-xs text-gray-400">
              Je hebt de enquete {responses.length}x ingevuld
            </p>
          )}
        </div>
      </div>
    )
  }

  // Bezig — vraag per vraag
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      {/* Progress bar */}
      <div
        className="mb-6 animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '0ms', animationFillMode: 'forwards' }}
      >
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Vraag {huidigeVraag + 1} van {SURVEY_VRAGEN.length}</span>
          <span className="font-extrabold text-indigo-600">{Math.round(progress)}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100/80 glass">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div
        className="glass glass-strong rounded-3xl p-8 card-glow animate-fade-in-up"
        style={{ opacity: 0, animationDelay: '100ms', animationFillMode: 'forwards' }}
      >
        <h2 className="mb-8 text-center text-lg font-extrabold text-gray-900">
          {SURVEY_VRAGEN[huidigeVraag]}
        </h2>

        {/* Emoji knoppen */}
        <div className="flex justify-center gap-3 sm:gap-4 mb-8">
          {SURVEY_EMOJIS.map((emoji, idx) => {
            const waarde = idx + 1
            const selected = antwoorden[huidigeVraag] === waarde
            return (
              <button
                key={idx}
                className={`flex flex-col items-center gap-1.5 rounded-2xl p-4 transition-all ${
                  selected
                    ? 'ring-2 ring-indigo-500 scale-110 bg-indigo-50/80 shadow-lg shadow-indigo-500/10'
                    : 'glass card-hover hover:scale-105'
                }`}
                onClick={() => handleAntwoord(waarde)}
              >
                <span className="text-4xl">{emoji}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{waarde}/5</span>
              </button>
            )
          })}
        </div>

        {/* Navigatie */}
        <div className="flex justify-between">
          <button
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white/80 px-4 py-2.5 text-sm font-bold text-gray-700 transition-all hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={handleVorige}
            disabled={huidigeVraag === 0}
          >
            <ChevronLeft className="h-4 w-4" /> Vorige
          </button>
          <button
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={handleVolgende}
            disabled={antwoorden[huidigeVraag] === 0}
          >
            {huidigeVraag === SURVEY_VRAGEN.length - 1 ? 'Afronden' : 'Volgende'}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

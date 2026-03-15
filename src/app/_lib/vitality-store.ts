import { CHALLENGES, type ChallengeDeelname } from '../_data/challenges'
import { HABITS, type HabitLog } from '../_data/habits'

// ── Types ──────────────────────────────────────────────

export interface VitalityUser {
  naam: string
  email: string
  bedrijf: string
  team: string
  startDatum: string
  isAdmin?: boolean
}

export interface SurveyResponse {
  id: string
  datum: string
  antwoorden: number[] // 1-5 per vraag
}

export interface BadgeInfo {
  id: string
  naam: string
  emoji: string
  beschrijving: string
  voorwaarde: () => boolean
}

// ── Constanten ─────────────────────────────────────────

const KEYS = {
  user: 'vitality-user',
  habits: 'vitality-habit-logs',
  activeHabits: 'vitality-active-habits',
  challenges: 'vitality-challenge-deelnames',
  surveys: 'vitality-survey-responses',
  badges: 'vitality-badges',
}

export const TEAMS = ['Sales', 'Operations', 'Warehouse', 'Management']
export const BEDRIJFSCODE = 'VITAAL2026'

// ── SSR Guard ──────────────────────────────────────────

function isBrowser(): boolean {
  return typeof window !== 'undefined'
}

// ── User ───────────────────────────────────────────────

export function getUser(): VitalityUser | null {
  if (!isBrowser()) return null
  const raw = localStorage.getItem(KEYS.user)
  return raw ? JSON.parse(raw) : null
}

export function setUser(user: VitalityUser): void {
  if (!isBrowser()) return
  localStorage.setItem(KEYS.user, JSON.stringify(user))
  window.dispatchEvent(new Event('vitality-update'))
}

export function clearUser(): void {
  if (!isBrowser()) return
  Object.values(KEYS).forEach(key => localStorage.removeItem(key))
  window.dispatchEvent(new Event('vitality-update'))
}

// ── Active Habits ──────────────────────────────────────

export function getActiveHabitIds(): string[] {
  if (!isBrowser()) return []
  const raw = localStorage.getItem(KEYS.activeHabits)
  if (raw) return JSON.parse(raw)
  // Default: eerste 6 habits
  const defaults = HABITS.slice(0, 6).map(h => h.id)
  localStorage.setItem(KEYS.activeHabits, JSON.stringify(defaults))
  return defaults
}

export function setActiveHabitIds(ids: string[]): void {
  if (!isBrowser()) return
  localStorage.setItem(KEYS.activeHabits, JSON.stringify(ids))
  window.dispatchEvent(new Event('vitality-update'))
}

export function toggleActiveHabit(id: string): void {
  const current = getActiveHabitIds()
  if (current.includes(id)) {
    setActiveHabitIds(current.filter(h => h !== id))
  } else {
    setActiveHabitIds([...current, id])
  }
}

// ── Habit Logs ─────────────────────────────────────────

export function getHabitLogs(): HabitLog[] {
  if (!isBrowser()) return []
  const raw = localStorage.getItem(KEYS.habits)
  return raw ? JSON.parse(raw) : []
}

function saveHabitLogs(logs: HabitLog[]): void {
  if (!isBrowser()) return
  localStorage.setItem(KEYS.habits, JSON.stringify(logs))
  window.dispatchEvent(new Event('vitality-update'))
}

export function logHabit(habitId: string, datum: string): void {
  const logs = getHabitLogs()
  const exists = logs.find(l => l.habitId === habitId && l.datum === datum)
  if (exists) {
    // Toggle off
    saveHabitLogs(logs.filter(l => !(l.habitId === habitId && l.datum === datum)))
  } else {
    saveHabitLogs([...logs, { habitId, datum }])
  }
  checkEnKenBadgesToe()
}

export function isHabitVoltooidVandaag(habitId: string): boolean {
  const vandaag = getVandaag()
  return getHabitLogs().some(l => l.habitId === habitId && l.datum === vandaag)
}

export function getStreakVoorHabit(habitId: string): number {
  const logs = getHabitLogs().filter(l => l.habitId === habitId)
  const datums = [...new Set(logs.map(l => l.datum))].sort().reverse()
  if (datums.length === 0) return 0

  let streak = 0
  const vandaag = new Date(getVandaag())

  for (let i = 0; i < 365; i++) {
    const dag = new Date(vandaag)
    dag.setDate(dag.getDate() - i)
    const dagStr = dag.toISOString().split('T')[0]
    if (datums.includes(dagStr)) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  return streak
}

export function getHabitsVandaag(): { total: number; voltooid: number } {
  const activeIds = getActiveHabitIds()
  const vandaag = getVandaag()
  const logs = getHabitLogs().filter(l => l.datum === vandaag && activeIds.includes(l.habitId))
  return { total: activeIds.length, voltooid: logs.length }
}

export function getHabitLogsVoorWeek(habitId: string): boolean[] {
  const logs = getHabitLogs().filter(l => l.habitId === habitId)
  const vandaag = new Date(getVandaag())
  const result: boolean[] = []
  for (let i = 6; i >= 0; i--) {
    const dag = new Date(vandaag)
    dag.setDate(dag.getDate() - i)
    const dagStr = dag.toISOString().split('T')[0]
    result.push(logs.some(l => l.datum === dagStr))
  }
  return result
}

// ── Challenges ─────────────────────────────────────────

export function getDeelnames(): ChallengeDeelname[] {
  if (!isBrowser()) return []
  const raw = localStorage.getItem(KEYS.challenges)
  return raw ? JSON.parse(raw) : []
}

function saveDeelnames(deelnames: ChallengeDeelname[]): void {
  if (!isBrowser()) return
  localStorage.setItem(KEYS.challenges, JSON.stringify(deelnames))
  window.dispatchEvent(new Event('vitality-update'))
}

export function neemDeel(challengeId: string): void {
  const deelnames = getDeelnames()
  if (deelnames.find(d => d.challengeId === challengeId)) return
  deelnames.push({
    challengeId,
    startDatum: getVandaag(),
    voortgang: [],
    voltooid: false,
  })
  saveDeelnames(deelnames)
}

export function logChallengeDay(challengeId: string): void {
  const deelnames = getDeelnames()
  const deelname = deelnames.find(d => d.challengeId === challengeId)
  if (!deelname) return
  const challenge = CHALLENGES.find(c => c.id === challengeId)
  if (!deelname.voortgang) deelname.voortgang = []

  // Bereken dag-index
  const start = new Date(deelname.startDatum)
  const nu = new Date(getVandaag())
  const dagIndex = Math.floor((nu.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))

  // Vul eventuele gaten op met false
  while (deelname.voortgang.length <= dagIndex) {
    deelname.voortgang.push(false)
  }
  // Toggle vandaag
  deelname.voortgang[dagIndex] = !deelname.voortgang[dagIndex]

  // Check voltooid
  if (challenge && deelname.voortgang.filter(Boolean).length >= challenge.duur) {
    deelname.voltooid = true
  }

  saveDeelnames(deelnames)
  checkEnKenBadgesToe()
}

export function getActieveChallenges(): ChallengeDeelname[] {
  return getDeelnames().filter(d => !d.voltooid)
}

export function getVoltooideChallenges(): ChallengeDeelname[] {
  return getDeelnames().filter(d => d.voltooid)
}

export function isDagVoltooid(challengeId: string): boolean {
  const deelname = getDeelnames().find(d => d.challengeId === challengeId)
  if (!deelname) return false
  const start = new Date(deelname.startDatum)
  const nu = new Date(getVandaag())
  const dagIndex = Math.floor((nu.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return deelname.voortgang[dagIndex] === true
}

// ── Surveys ────────────────────────────────────────────

export const SURVEY_VRAGEN = [
  'Hoe voel je je vandaag?',
  'Hoe goed slaap je de laatste week?',
  'Hoe tevreden ben je met je werk-privébalans?',
  'Hoe verbonden voel je je met je team?',
  'Hoe gestrest voel je je? (1=heel gestrest, 5=ontspannen)',
  'Hoe gezond eet je de laatste tijd?',
  'Hoe actief ben je fysiek?',
  'Hoe gemotiveerd ben je op werk?',
]

export const SURVEY_EMOJIS = ['😫', '😟', '😐', '🙂', '😊']

export function getSurveyResponses(): SurveyResponse[] {
  if (!isBrowser()) return []
  const raw = localStorage.getItem(KEYS.surveys)
  return raw ? JSON.parse(raw) : []
}

export function saveSurveyResponse(antwoorden: number[]): void {
  if (!isBrowser()) return
  const responses = getSurveyResponses()
  responses.push({
    id: `survey-${Date.now()}`,
    datum: getVandaag(),
    antwoorden,
  })
  localStorage.setItem(KEYS.surveys, JSON.stringify(responses))
  window.dispatchEvent(new Event('vitality-update'))
  checkEnKenBadgesToe()
}

export function kanSurveyInvullen(): boolean {
  const responses = getSurveyResponses()
  if (responses.length === 0) return true
  const laatste = responses[responses.length - 1]
  const diff = Math.floor((new Date(getVandaag()).getTime() - new Date(laatste.datum).getTime()) / (1000 * 60 * 60 * 24))
  return diff >= 14
}

// ── Punten ─────────────────────────────────────────────

export function getTotalePunten(): number {
  let punten = 0

  // Challenge punten
  const deelnames = getDeelnames()
  for (const d of deelnames) {
    const challenge = CHALLENGES.find(c => c.id === d.challengeId)
    if (challenge && d.voltooid) {
      punten += challenge.punten
    } else if (challenge) {
      // Gedeeltelijke punten
      const voltooideDagen = d.voortgang.filter(Boolean).length
      punten += Math.floor((voltooideDagen / challenge.duur) * challenge.punten * 0.5)
    }
  }

  // Habit punten
  const logs = getHabitLogs()
  for (const log of logs) {
    const habit = HABITS.find(h => h.id === log.habitId)
    if (habit) punten += habit.streakPunten
  }

  // Survey punten
  punten += getSurveyResponses().length * 25

  return punten
}

// ── Gezondheids Score ──────────────────────────────────

export function berekenGezondheidsScore(): number {
  const user = getUser()
  if (!user) return 0

  let score = 50 // Baseline

  // Habit consistency (max +30)
  const activeIds = getActiveHabitIds()
  if (activeIds.length > 0) {
    const streaks = activeIds.map(id => getStreakVoorHabit(id))
    const avgStreak = streaks.reduce((a, b) => a + b, 0) / activeIds.length
    score += Math.min(30, avgStreak * 5)
  }

  // Challenge participation (max +15)
  const deelnames = getDeelnames()
  const actief = deelnames.filter(d => !d.voltooid).length
  const voltooid = deelnames.filter(d => d.voltooid).length
  score += Math.min(15, actief * 3 + voltooid * 5)

  // Survey wellbeing (max +5)
  const surveys = getSurveyResponses()
  if (surveys.length > 0) {
    const laatste = surveys[surveys.length - 1]
    const avg = laatste.antwoorden.reduce((a, b) => a + b, 0) / laatste.antwoorden.length
    score += avg // 1-5
  }

  return Math.min(100, Math.max(0, Math.round(score)))
}

export function getScoreLabel(score: number): { label: string; kleur: string } {
  if (score >= 80) return { label: 'Uitstekend', kleur: '#10B981' }
  if (score >= 65) return { label: 'Goed', kleur: '#34D399' }
  if (score >= 50) return { label: 'Gemiddeld', kleur: '#F59E0B' }
  if (score >= 35) return { label: 'Kan beter', kleur: '#F97316' }
  return { label: 'Aandacht nodig', kleur: '#EF4444' }
}

// ── Badges ─────────────────────────────────────────────

export function getBadges(): string[] {
  if (!isBrowser()) return []
  const raw = localStorage.getItem(KEYS.badges)
  return raw ? JSON.parse(raw) : []
}

function saveBadges(badges: string[]): void {
  if (!isBrowser()) return
  localStorage.setItem(KEYS.badges, JSON.stringify(badges))
}

export const ALLE_BADGES: BadgeInfo[] = [
  { id: 'eerste-stap', naam: 'Eerste Stap', emoji: '🌱', beschrijving: 'Eerste habit check-in voltooid', voorwaarde: () => getHabitLogs().length >= 1 },
  { id: 'vuurstarter', naam: 'Vuurstarter', emoji: '🔥', beschrijving: '3-daagse streak bereikt', voorwaarde: () => { const ids = getActiveHabitIds(); return ids.some(id => getStreakVoorHabit(id) >= 3) } },
  { id: 'weekkampioen', naam: 'Weekkampioen', emoji: '⚡', beschrijving: '7-daagse streak bereikt', voorwaarde: () => { const ids = getActiveHabitIds(); return ids.some(id => getStreakVoorHabit(id) >= 7) } },
  { id: 'maandmeester', naam: 'Maandmeester', emoji: '🏆', beschrijving: '30-daagse streak bereikt', voorwaarde: () => { const ids = getActiveHabitIds(); return ids.some(id => getStreakVoorHabit(id) >= 30) } },
  { id: 'challenger', naam: 'Challenger', emoji: '🎯', beschrijving: 'Eerste challenge voltooid', voorwaarde: () => getVoltooideChallenges().length >= 1 },
  { id: 'supersporter', naam: 'Supersporter', emoji: '💪', beschrijving: '3 challenges voltooid', voorwaarde: () => getVoltooideChallenges().length >= 3 },
  { id: 'zen-meester', naam: 'Zen Meester', emoji: '🧘', beschrijving: 'Mentale challenge voltooid', voorwaarde: () => getVoltooideChallenges().some(d => { const c = CHALLENGES.find(ch => ch.id === d.challengeId); return c?.categorie === 'mentaal' }) },
  { id: 'hydratatie-hero', naam: 'Hydratatie Hero', emoji: '💧', beschrijving: 'Hydratatie challenge voltooid', voorwaarde: () => getVoltooideChallenges().some(d => d.challengeId === 'hydratatie-hero') },
  { id: 'teamspeler', naam: 'Teamspeler', emoji: '👥', beschrijving: 'Sociale challenge voltooid', voorwaarde: () => getVoltooideChallenges().some(d => { const c = CHALLENGES.find(ch => ch.id === d.challengeId); return c?.categorie === 'sociaal' }) },
  { id: 'vitaliteitskampioen', naam: 'Vitaliteitskampioen', emoji: '⭐', beschrijving: 'Gezondheids-score boven 80', voorwaarde: () => berekenGezondheidsScore() >= 80 },
]

export function checkEnKenBadgesToe(): void {
  const current = getBadges()
  let changed = false
  for (const badge of ALLE_BADGES) {
    if (!current.includes(badge.id) && badge.voorwaarde()) {
      current.push(badge.id)
      changed = true
    }
  }
  if (changed) {
    saveBadges(current)
    window.dispatchEvent(new Event('vitality-update'))
  }
}

// ── Team Data (gesimuleerd) ────────────────────────────

export interface TeamLid {
  naam: string
  team: string
  score: number
  punten: number
  streak: number
  badges: number
}

export function getTeamStats(): { teams: { naam: string; gemScore: number; totalePunten: number; leden: number }[]; individueel: TeamLid[] } {
  const user = getUser()

  // Gesimuleerde medewerkers
  const simMedewerkers: TeamLid[] = [
    { naam: 'Lisa de Vries', team: 'Sales', score: 82, punten: 1240, streak: 12, badges: 6 },
    { naam: 'Mark Bakker', team: 'Sales', score: 71, punten: 890, streak: 5, badges: 4 },
    { naam: 'Sophie Jansen', team: 'Operations', score: 88, punten: 1450, streak: 21, badges: 8 },
    { naam: 'Tom Visser', team: 'Operations', score: 65, punten: 720, streak: 3, badges: 3 },
    { naam: 'Emma Smit', team: 'Operations', score: 76, punten: 980, streak: 8, badges: 5 },
    { naam: 'Daan Mulder', team: 'Warehouse', score: 58, punten: 520, streak: 2, badges: 2 },
    { naam: 'Julia Bos', team: 'Warehouse', score: 73, punten: 870, streak: 7, badges: 4 },
    { naam: 'Lars Peters', team: 'Warehouse', score: 69, punten: 780, streak: 4, badges: 3 },
    { naam: 'Anna Groot', team: 'Management', score: 85, punten: 1320, streak: 15, badges: 7 },
    { naam: 'Pieter Hendriks', team: 'Management', score: 62, punten: 640, streak: 1, badges: 2 },
  ]

  // Voeg huidige gebruiker toe
  if (user) {
    simMedewerkers.push({
      naam: user.naam + ' (jij)',
      team: user.team,
      score: berekenGezondheidsScore(),
      punten: getTotalePunten(),
      streak: Math.max(...getActiveHabitIds().map(id => getStreakVoorHabit(id)), 0),
      badges: getBadges().length,
    })
  }

  // Sort op punten
  simMedewerkers.sort((a, b) => b.punten - a.punten)

  // Team totalen
  const teamMap = new Map<string, { scores: number[]; punten: number; leden: number }>()
  for (const m of simMedewerkers) {
    if (!teamMap.has(m.team)) teamMap.set(m.team, { scores: [], punten: 0, leden: 0 })
    const t = teamMap.get(m.team)!
    t.scores.push(m.score)
    t.punten += m.punten
    t.leden++
  }

  const teams = TEAMS.map(naam => {
    const t = teamMap.get(naam)
    return {
      naam,
      gemScore: t ? Math.round(t.scores.reduce((a, b) => a + b, 0) / t.scores.length) : 0,
      totalePunten: t?.punten || 0,
      leden: t?.leden || 0,
    }
  }).sort((a, b) => b.totalePunten - a.totalePunten)

  return { teams, individueel: simMedewerkers }
}

// ── HR Dashboard Data (gesimuleerd) ────────────────────

export function getHRStats() {
  const user = getUser()
  const teamStats = getTeamStats()

  return {
    totaalMedewerkers: teamStats.individueel.length,
    actiefPercentage: 78,
    gemiddeldeScore: Math.round(teamStats.individueel.reduce((a, m) => a + m.score, 0) / teamStats.individueel.length),
    actieveChallenges: 8,
    surveyResponseRate: 65,
    scoreDistributie: [
      { range: '0-20', count: 0 },
      { range: '20-40', count: 1 },
      { range: '40-60', count: 2 },
      { range: '60-80', count: 5 },
      { range: '80-100', count: 3 },
    ],
    categoriePopulariteit: [
      { categorie: 'Beweging', deelnames: 42 },
      { categorie: 'Voeding', deelnames: 35 },
      { categorie: 'Mentaal', deelnames: 28 },
      { categorie: 'Slaap', deelnames: 22 },
      { categorie: 'Sociaal', deelnames: 31 },
    ],
    maandTrend: [
      { maand: 'Jan', score: 62 },
      { maand: 'Feb', score: 67 },
      { maand: 'Mrt', score: 72 },
    ],
    medewerkers: teamStats.individueel,
    isAdmin: user?.isAdmin || user?.email?.includes('admin') || user?.email?.includes('hr') || false,
  }
}

// ── Helpers ────────────────────────────────────────────

export function getVandaag(): string {
  return new Date().toISOString().split('T')[0]
}

export function getLangestStreak(): number {
  const activeIds = getActiveHabitIds()
  if (activeIds.length === 0) return 0
  return Math.max(...activeIds.map(id => getStreakVoorHabit(id)), 0)
}

import type { ChallengeCategorie } from './challenges'

export interface Habit {
  id: string
  naam: string
  beschrijving: string
  categorie: ChallengeCategorie
  frequentie: 'dagelijks' | 'wekelijks'
  streakPunten: number
}

export interface HabitLog {
  habitId: string
  datum: string // YYYY-MM-DD
}

export const HABITS: Habit[] = [
  {
    id: 'stappen-8000',
    naam: '8.000 stappen',
    beschrijving: 'Loop minimaal 8.000 stappen vandaag',
    categorie: 'beweging',
    frequentie: 'dagelijks',
    streakPunten: 10,
  },
  {
    id: 'water-2l',
    naam: '2 liter water',
    beschrijving: 'Drink minimaal 2 liter water',
    categorie: 'voeding',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
  {
    id: 'slaap-7uur',
    naam: '7+ uur slaap',
    beschrijving: 'Slaap minimaal 7 uur vannacht',
    categorie: 'slaap',
    frequentie: 'dagelijks',
    streakPunten: 10,
  },
  {
    id: 'meditatie',
    naam: 'Meditatie 10 min',
    beschrijving: 'Mediteer of doe een ademhalingsoefening van 10 minuten',
    categorie: 'mentaal',
    frequentie: 'dagelijks',
    streakPunten: 10,
  },
  {
    id: 'gezond-ontbijt',
    naam: 'Gezond ontbijt',
    beschrijving: 'Begin de dag met een gezond en voedzaam ontbijt',
    categorie: 'voeding',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
  {
    id: 'trap-ipv-lift',
    naam: 'Trap i.p.v. lift',
    beschrijving: 'Neem de trap in plaats van de lift',
    categorie: 'beweging',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
  {
    id: 'geen-scherm-bed',
    naam: 'Geen scherm voor bed',
    beschrijving: 'Gebruik geen schermen in het laatste uur voor het slapen',
    categorie: 'slaap',
    frequentie: 'dagelijks',
    streakPunten: 10,
  },
  {
    id: 'fruit-snack',
    naam: 'Fruit als snack',
    beschrijving: 'Kies fruit in plaats van een ongezonde snack',
    categorie: 'voeding',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
  {
    id: 'wandeling-lunch',
    naam: 'Wandeling in de lunch',
    beschrijving: 'Maak een wandeling van minimaal 15 minuten tijdens de lunchpauze',
    categorie: 'beweging',
    frequentie: 'dagelijks',
    streakPunten: 10,
  },
  {
    id: 'stretchen',
    naam: 'Stretchen',
    beschrijving: 'Doe 5 minuten stretchoefeningen',
    categorie: 'beweging',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
  {
    id: 'dankbaarheid',
    naam: 'Dankbaarheid journaal',
    beschrijving: 'Schrijf 3 dingen op waar je dankbaar voor bent',
    categorie: 'mentaal',
    frequentie: 'dagelijks',
    streakPunten: 10,
  },
  {
    id: 'geen-alcohol',
    naam: 'Geen alcohol',
    beschrijving: 'Drink vandaag geen alcohol',
    categorie: 'voeding',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
  {
    id: 'collega-helpen',
    naam: 'Collega helpen',
    beschrijving: 'Help een collega met een taak of vraag',
    categorie: 'sociaal',
    frequentie: 'dagelijks',
    streakPunten: 10,
  },
  {
    id: 'buiten-pauze',
    naam: 'Buiten pauze',
    beschrijving: 'Neem je pauze buiten in de frisse lucht',
    categorie: 'beweging',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
  {
    id: 'ademhaling',
    naam: 'Ademhalingsoefening',
    beschrijving: 'Doe een ademhalingsoefening van 5 minuten (bijv. 4-7-8 methode)',
    categorie: 'mentaal',
    frequentie: 'dagelijks',
    streakPunten: 5,
  },
]

export function getHabitById(id: string): Habit | undefined {
  return HABITS.find(h => h.id === id)
}

export function getHabitsByCategorie(categorie: ChallengeCategorie): Habit[] {
  return HABITS.filter(h => h.categorie === categorie)
}

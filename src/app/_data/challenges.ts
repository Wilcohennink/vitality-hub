export type ChallengeCategorie = 'beweging' | 'voeding' | 'mentaal' | 'slaap' | 'sociaal'

export interface Challenge {
  id: string
  titel: string
  beschrijving: string
  categorie: ChallengeCategorie
  duur: number
  dagelijkseActie: string
  punten: number
  deelnemers: number
  moeilijkheid: 'makkelijk' | 'gemiddeld' | 'uitdagend'
}

export interface ChallengeDeelname {
  challengeId: string
  startDatum: string
  voortgang: boolean[]
  voltooid: boolean
}

export const CATEGORIE_CONFIG: Record<ChallengeCategorie, { label: string; kleur: string; bg: string; icon: string }> = {
  beweging: { label: 'Beweging', kleur: '#10B981', bg: '#ECFDF5', icon: 'Activity' },
  voeding: { label: 'Voeding', kleur: '#F59E0B', bg: '#FFFBEB', icon: 'Apple' },
  mentaal: { label: 'Mentaal', kleur: '#6366F1', bg: '#EEF2FF', icon: 'Brain' },
  slaap: { label: 'Slaap', kleur: '#8B5CF6', bg: '#F5F3FF', icon: 'Moon' },
  sociaal: { label: 'Sociaal', kleur: '#EC4899', bg: '#FDF2F8', icon: 'Heart' },
}

export const CHALLENGES: Challenge[] = [
  {
    id: '10000-stappen',
    titel: '10.000 Stappen Challenge',
    beschrijving: 'Loop elke dag minimaal 10.000 stappen. Gebruik je telefoon of smartwatch om bij te houden. Beweging is de basis van een gezond leven!',
    categorie: 'beweging',
    duur: 14,
    dagelijkseActie: 'Loop vandaag minimaal 10.000 stappen',
    punten: 200,
    deelnemers: 47,
    moeilijkheid: 'gemiddeld',
  },
  {
    id: 'deskercise-week',
    titel: 'Deskercise Week',
    beschrijving: 'Doe elke werkdag 3 korte oefeningen aan je bureau. Stretchen, squats, of een korte wandeling — alles telt!',
    categorie: 'beweging',
    duur: 5,
    dagelijkseActie: 'Doe 3 oefeningen aan je bureau',
    punten: 75,
    deelnemers: 32,
    moeilijkheid: 'makkelijk',
  },
  {
    id: 'fiets-naar-werk',
    titel: 'Fiets naar Werk',
    beschrijving: 'Pak de fiets naar werk in plaats van de auto. Of stap een halte eerder uit en loop het laatste stuk. Goed voor je en het milieu!',
    categorie: 'beweging',
    duur: 10,
    dagelijkseActie: 'Fiets of wandel (deels) naar werk',
    punten: 150,
    deelnemers: 23,
    moeilijkheid: 'gemiddeld',
  },
  {
    id: 'hydratatie-hero',
    titel: 'Hydratatie Hero',
    beschrijving: 'Drink elke dag minimaal 2 liter water. Zet een fles op je bureau en vul deze regelmatig bij. Je lichaam heeft het nodig!',
    categorie: 'voeding',
    duur: 7,
    dagelijkseActie: 'Drink minimaal 2 liter water',
    punten: 100,
    deelnemers: 56,
    moeilijkheid: 'makkelijk',
  },
  {
    id: 'gezond-lunchen',
    titel: 'Gezond Lunchen',
    beschrijving: 'Bereid een gezonde lunch voor met groenten, eiwitten en volkoren. Geen fastfood of kant-en-klaarmaaltijden!',
    categorie: 'voeding',
    duur: 10,
    dagelijkseActie: 'Eet een zelfbereide gezonde lunch',
    punten: 120,
    deelnemers: 29,
    moeilijkheid: 'gemiddeld',
  },
  {
    id: 'geen-suiker-week',
    titel: 'Geen Suiker Week',
    beschrijving: 'Vermijd toegevoegde suikers voor een hele week. Geen snoep, koekjes, frisdrank of sappen. Ontdek hoe lekker natuurlijk eten is!',
    categorie: 'voeding',
    duur: 7,
    dagelijkseActie: 'Eet geen producten met toegevoegde suiker',
    punten: 100,
    deelnemers: 18,
    moeilijkheid: 'uitdagend',
  },
  {
    id: 'mindfulness-maand',
    titel: 'Mindfulness Maand',
    beschrijving: 'Mediteer of doe een mindfulness-oefening van minimaal 10 minuten per dag. Begin klein en bouw het op. Rust in je hoofd begint hier.',
    categorie: 'mentaal',
    duur: 30,
    dagelijkseActie: 'Mediteer of doe een mindfulness-oefening (10 min)',
    punten: 300,
    deelnemers: 41,
    moeilijkheid: 'uitdagend',
  },
  {
    id: 'digital-detox',
    titel: 'Digital Detox',
    beschrijving: 'Zet je telefoon elke avond om 20:00 uur weg en pak hem pas de volgende ochtend weer op. Geef je brein rust van schermen.',
    categorie: 'mentaal',
    duur: 5,
    dagelijkseActie: 'Geen schermen na 20:00 uur',
    punten: 80,
    deelnemers: 35,
    moeilijkheid: 'gemiddeld',
  },
  {
    id: 'slaaphygiene',
    titel: 'Slaaphygiëne Challenge',
    beschrijving: 'Ga elke avond op dezelfde tijd naar bed en sta op dezelfde tijd op. Zorg voor een donkere, koele slaapkamer. Slaap is je superkracht!',
    categorie: 'slaap',
    duur: 14,
    dagelijkseActie: 'Ga voor 23:00 naar bed en slaap 7+ uur',
    punten: 180,
    deelnemers: 38,
    moeilijkheid: 'gemiddeld',
  },
  {
    id: 'vroeg-opstaan',
    titel: 'Vroeg Opstaan Sprint',
    beschrijving: 'Sta 7 dagen lang voor 6:30 op. Gebruik de extra ochtendtijd voor een wandeling, meditatie of rustig ontbijt.',
    categorie: 'slaap',
    duur: 7,
    dagelijkseActie: 'Sta voor 6:30 op',
    punten: 100,
    deelnemers: 15,
    moeilijkheid: 'uitdagend',
  },
  {
    id: 'complimenten-week',
    titel: 'Complimenten Week',
    beschrijving: 'Geef elke dag minimaal 2 oprechte complimenten aan collega\'s. Een positieve werkomgeving begint bij jou!',
    categorie: 'sociaal',
    duur: 5,
    dagelijkseActie: 'Geef 2 oprechte complimenten aan collega\'s',
    punten: 60,
    deelnemers: 44,
    moeilijkheid: 'makkelijk',
  },
  {
    id: 'lunch-buddy',
    titel: 'Lunch Buddy',
    beschrijving: 'Lunch 10 dagen lang met een andere collega dan normaal. Leer nieuwe mensen kennen en versterk je netwerk binnen het bedrijf.',
    categorie: 'sociaal',
    duur: 10,
    dagelijkseActie: 'Lunch met een (andere) collega',
    punten: 120,
    deelnemers: 27,
    moeilijkheid: 'makkelijk',
  },
]

export function getChallengeById(id: string): Challenge | undefined {
  return CHALLENGES.find(c => c.id === id)
}

export function getChallengesByCategorie(categorie: ChallengeCategorie): Challenge[] {
  return CHALLENGES.filter(c => c.categorie === categorie)
}

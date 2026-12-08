// All the words and pictures on the site live here. Everything is fictional placeholder content.
import { art } from '../lib/utils.js'

export const brand = {
  name: 'VOIDLINE',
  tagline: 'Play beyond the line',
  email: 'hello@example.com',
}

export const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/games', label: 'Games' },
  { to: '/roster', label: 'Roster' },
  { to: '/arena', label: 'Arena' },
]

export const games = [
  {
    id: 'ironveil',
    title: 'Ironveil',
    genre: 'Tactical shooter',
    color: '#c6ff3d',
    image: art('ironveil'),
    rank: '#1 Region',
    squad: '5 players',
    blurb: 'Five operators, one plan, zero noise. Our flagship division wins rounds before the first shot.',
  },
  {
    id: 'skybreakers',
    title: 'Skybreakers',
    genre: 'Battle royale',
    color: '#9d7bff',
    image: art('skybreakers'),
    rank: '#3 World',
    squad: '4 players',
    blurb: 'Drop from the clouds, take the island, hold the sky. Chaos is just another resource.',
  },
  {
    id: 'ashen-crown',
    title: 'Ashen Crown',
    genre: 'Arena MOBA',
    color: '#ff7a2b',
    image: art('ashen-crown'),
    rank: '2x Champions',
    squad: '5 players',
    blurb: 'Patient, ruthless, coordinated. The crown is not given. It is taken, lane by lane.',
  },
  {
    id: 'drift-zero',
    title: 'Drift//Zero',
    genre: 'Arcade racing',
    color: '#38e1ff',
    image: art('drift-zero'),
    rank: '14 Podiums',
    squad: '3 drivers',
    blurb: 'Neon asphalt at 400 km/h. Brake late, drift long and never look at the mirrors.',
  },
]

export const players = [
  { id: 'kairo', tag: 'KAIRO', name: 'Aren Sato', role: 'In-game leader', game: 'ironveil', number: '07', color: '#c6ff3d', stats: { Aim: 91, Vision: 98, Clutch: 94 }, kd: '1.42', wins: 212 },
  { id: 'vesper', tag: 'VESPER', name: 'Ines Duarte', role: 'Assassin', game: 'ashen-crown', number: '13', color: '#9d7bff', stats: { Aim: 88, Vision: 86, Clutch: 99 }, kd: '1.67', wins: 187 },
  { id: 'nyx', tag: 'NYX', name: 'Mika Larsen', role: 'Sniper', game: 'skybreakers', number: '21', color: '#38e1ff', stats: { Aim: 99, Vision: 84, Clutch: 89 }, kd: '1.58', wins: 164 },
  { id: 'rook', tag: 'ROOK', name: 'Dario Vance', role: 'Entry fragger', game: 'ironveil', number: '99', color: '#ff4b2b', stats: { Aim: 95, Vision: 78, Clutch: 90 }, kd: '1.35', wins: 198 },
  { id: 'sable', tag: 'SABLE', name: 'Priya Rao', role: 'Support', game: 'ashen-crown', number: '04', color: '#ff2e88', stats: { Aim: 80, Vision: 97, Clutch: 92 }, kd: '1.12', wins: 176 },
  { id: 'juno', tag: 'JUNO', name: 'Theo Okafor', role: 'Driver', game: 'drift-zero', number: '88', color: '#ffb02e', stats: { Aim: 93, Vision: 89, Clutch: 95 }, kd: '—', wins: 141 },
  { id: 'orin', tag: 'ORIN', name: 'Sven Halloran', role: 'Scout', game: 'skybreakers', number: '33', color: '#38ffb0', stats: { Aim: 86, Vision: 95, Clutch: 82 }, kd: '1.29', wins: 119 },
  { id: 'lumen', tag: 'LUMEN', name: 'Yara Benali', role: 'Driver', game: 'drift-zero', number: '56', color: '#9db4ff', stats: { Aim: 90, Vision: 92, Clutch: 87 }, kd: '—', wins: 97 },
].map((p) => ({ ...p, image: art(`player-${p.id}`) }))

export const stats = [
  { value: 47, suffix: '', label: 'Trophies lifted', note: 'Across four titles since 2019' },
  { value: 12.4, prefix: '$', suffix: 'M', decimals: 1, label: 'Prize money won', note: 'Shared with players and staff' },
  { value: 38, suffix: '', label: 'Pro athletes', note: 'From 16 countries, one jersey' },
  { value: 26, suffix: 'M', label: 'Fans on the line', note: 'Streaming, shouting, believing' },
]

export const pillars = [
  { title: 'Bootcamp', color: '#c6ff3d', text: 'Eight-week residential blocks with scrim partners, review rooms and a head coach per division.', points: ['6h structured practice', 'Daily VOD review', 'Role-specific drills'] },
  { title: 'Analytics', color: '#7a5cff', text: 'Every round is logged. Our analysts turn thousands of positions into three things to do tomorrow.', points: ['Opponent heatmaps', 'Draft simulation', 'Economy modelling'] },
  { title: 'Mindset', color: '#ff4b2b', text: 'Sports psychologists, sleep plans and a hard stop at night. Burnout is not a badge.', points: ['1:1 performance coaching', 'Sleep & nutrition plans', 'Off-season by contract'] },
  { title: 'Hardware', color: '#38e1ff', text: 'Tournament-identical rigs, 540Hz panels and controllers tuned to each player’s grip.', points: ['Sub-1ms input chain', 'Custom controller shells', 'Spare rig for every seat'] },
]

export const stories = [
  { title: 'Ironveil take the Winter Major', tag: 'Match report', date: '02 Dec', image: art('story-champions') },
  { title: 'VESPER signs through 2029', tag: 'Roster', date: '24 Nov', image: art('story-signing') },
  { title: 'Inside the new Hive facility', tag: 'Behind the line', date: '11 Nov', image: art('story-facility') },
  { title: 'Season 8 by the numbers', tag: 'Analytics', date: '30 Oct', image: art('story-season') },
]

export const honours = [
  { title: 'Winter Major', tag: 'Ironveil', date: '2026', image: art('story-champions') },
  { title: 'Crown Invitational', tag: 'Ashen Crown', date: '2026', image: art('story-season') },
  { title: 'Sky Series Finals', tag: 'Skybreakers', date: '2025', image: art('story-signing') },
  { title: 'Neon Grand Prix', tag: 'Drift//Zero', date: '2025', image: art('story-facility') },
]

export const majorDate = '2027-03-14T18:00:00Z'

// Quarter-finals first; every winner advances to the next column.
export const bracket = {
  quarter: [
    [['Voidline', 2, true], ['Redshift', 0]],
    [['Pale Orbit', 1], ['Kestrel Nine', 2, true]],
    [['Mirage Unit', 2, true], ['Tidewatch', 1]],
    [['Hollow Sun', 0], ['Glass Wolves', 2, true]],
  ],
  semi: [
    [['Voidline', 2, true], ['Kestrel Nine', 1]],
    [['Mirage Unit', 0], ['Glass Wolves', 2, true]],
  ],
  final: [[['Voidline', 3, true], ['Glass Wolves', 2]]],
  champion: 'Voidline',
}

export const schedule = [
  { date: 'Jan 16', title: 'Open Qualifiers', place: 'Online', text: '512 squads. Single elimination. No invites, no excuses.' },
  { date: 'Feb 06', title: 'Group Stage', place: 'Lisbon', text: 'Thirty-two teams in eight groups, best of three.' },
  { date: 'Feb 27', title: 'Playoffs', place: 'Seoul', text: 'Double elimination under studio lights.' },
  { date: 'Mar 14', title: 'Grand Final', place: 'Mumbai', text: 'Eighteen thousand seats. One trophy. Best of five.' },
]

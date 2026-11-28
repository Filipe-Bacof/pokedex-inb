export const POKEMON_TYPES = [
  'normal',
  'fire',
  'water',
  'grass',
  'electric',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
] as const

export type PokemonTypeName = (typeof POKEMON_TYPES)[number]

/** Badge colours for each type (full class strings so Tailwind finds them). */
export const TYPE_BADGE: Record<string, string> = {
  bug: 'bg-lime-500 border-lime-700 text-black',
  dark: 'bg-zinc-800 border-zinc-950 text-white',
  dragon: 'bg-indigo-600 border-indigo-800 text-white',
  electric: 'bg-yellow-400 border-yellow-600 text-black',
  fairy: 'bg-pink-300 border-pink-500 text-black',
  fighting: 'bg-red-700 border-red-900 text-white',
  fire: 'bg-orange-500 border-orange-700 text-black',
  flying: 'bg-violet-400 border-violet-600 text-black',
  ghost: 'bg-violet-800 border-violet-950 text-white',
  grass: 'bg-green-500 border-green-700 text-black',
  ground: 'bg-amber-400 border-amber-600 text-black',
  ice: 'bg-cyan-300 border-cyan-500 text-black',
  normal: 'bg-stone-300 border-stone-500 text-black',
  poison: 'bg-purple-600 border-purple-800 text-white',
  psychic: 'bg-pink-500 border-pink-700 text-white',
  rock: 'bg-yellow-700 border-yellow-900 text-white',
  steel: 'bg-slate-400 border-slate-600 text-black',
  water: 'bg-sky-500 border-sky-700 text-black',
}

/** Card glow / accent colour for each type. */
export const TYPE_ACCENT: Record<string, string> = {
  bug: 'from-lime-500/40',
  dark: 'from-zinc-500/40',
  dragon: 'from-indigo-500/50',
  electric: 'from-yellow-400/40',
  fairy: 'from-pink-300/40',
  fighting: 'from-red-600/40',
  fire: 'from-orange-500/40',
  flying: 'from-violet-400/40',
  ghost: 'from-violet-700/50',
  grass: 'from-green-500/40',
  ground: 'from-amber-400/40',
  ice: 'from-cyan-300/40',
  normal: 'from-stone-300/30',
  poison: 'from-purple-600/40',
  psychic: 'from-pink-500/40',
  rock: 'from-yellow-700/40',
  steel: 'from-slate-400/40',
  water: 'from-sky-500/40',
}

export function getTypeBackground(type?: string) {
  return type && (POKEMON_TYPES as readonly string[]).includes(type)
    ? `/bg-types/${type}.jpg`
    : '/bg-wild.png'
}

export const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

export function getStatColor(value: number) {
  if (value >= 120) return 'bg-emerald-400'
  if (value >= 90) return 'bg-lime-400'
  if (value >= 60) return 'bg-yellow-400'
  if (value >= 40) return 'bg-orange-400'
  return 'bg-red-500'
}

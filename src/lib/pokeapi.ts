const API = 'https://pokeapi.co/api/v2'
const SPRITES =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'

export const MISSINGNO = '/missingno.png'

type NamedResource = { name: string; url: string }
type Sprite = string | null

export interface PokemonType {
  slot: number
  type: NamedResource
}

export interface PokemonAbility {
  ability: NamedResource
  is_hidden: boolean
  slot: number
}

export interface PokemonStat {
  base_stat: number
  effort: number
  stat: NamedResource
}

export interface Pokemon {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number | null
  types: PokemonType[]
  abilities: PokemonAbility[]
  stats: PokemonStat[]
  moves: { move: NamedResource }[]
  species: NamedResource
  cries?: { latest: string | null; legacy: string | null }
  sprites: {
    front_default: Sprite
    front_shiny: Sprite
    other?: {
      'official-artwork'?: { front_default: Sprite; front_shiny: Sprite }
      showdown?: { front_default: Sprite; front_shiny: Sprite }
      home?: { front_default: Sprite; front_shiny: Sprite }
    }
    versions?: {
      'generation-v'?: {
        'black-white'?: {
          animated?: { front_default: Sprite; front_shiny: Sprite }
        }
      }
    }
  }
}

export interface PokemonSpecies {
  id: number
  name: string
  flavor_text_entries: {
    flavor_text: string
    language: NamedResource
    version: NamedResource
  }[]
  genera: { genus: string; language: NamedResource }[]
  varieties: { is_default: boolean; pokemon: NamedResource }[]
}

export interface PokemonIndexEntry {
  id: number
  name: string
}

/* ------------------------------------------------------------------ */
/* Fetch with an in-memory cache, so cards, modal and pokédex share    */
/* requests instead of hitting the API again for the same resource.    */
/* ------------------------------------------------------------------ */

const cache = new Map<string, Promise<unknown>>()

export class NotFoundError extends Error {}

function getJSON<T>(url: string): Promise<T> {
  const cached = cache.get(url)
  if (cached) return cached as Promise<T>

  const request = fetch(url).then(async (response) => {
    if (response.status === 404) throw new NotFoundError(url)
    if (!response.ok) throw new Error(`PokeAPI error ${response.status}`)
    return (await response.json()) as T
  })

  // Failed requests must not stay cached, so a retry can succeed.
  request.catch(() => cache.delete(url))
  cache.set(url, request)
  return request
}

/** "Mr. Mime " -> "mr-mime" */
export function normalizeQuery(query: string | number) {
  return `${query}`
    .trim()
    .toLowerCase()
    .replace(/[.'’:]/g, '')
    .replace(/\s+/g, '-')
    .replace(/^#?0*(?=\d)/, '')
}

export function getPokemon(query: string | number) {
  return getJSON<Pokemon>(`${API}/pokemon/${normalizeQuery(query)}`)
}

export function getSpecies(query: string | number) {
  return getJSON<PokemonSpecies>(
    `${API}/pokemon-species/${normalizeQuery(query)}`,
  )
}

/**
 * Finds a pokémon by name or number. Falls back to the species endpoint,
 * since some species (e.g. "deoxys", "giratina") only exist as forms.
 * Returns null when nothing is found.
 */
export async function findPokemon(query: string | number) {
  const normalized = normalizeQuery(query)
  if (!normalized || normalized === '0') return null

  try {
    return await getPokemon(normalized)
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error
  }

  try {
    const species = await getSpecies(normalized)
    const variety =
      species.varieties.find((v) => v.is_default) ?? species.varieties[0]
    return variety ? await getPokemon(variety.pokemon.name) : null
  } catch (error) {
    if (error instanceof NotFoundError) return null
    throw error
  }
}

/** All default pokémon (no alternate forms), ordered by national number. */
export async function getPokemonIndex(): Promise<PokemonIndexEntry[]> {
  const data = await getJSON<{ results: NamedResource[] }>(
    `${API}/pokemon?limit=100000`,
  )
  return data.results
    .map((item) => ({ id: idFromUrl(item.url), name: item.name }))
    .filter((item) => item.id > 0 && item.id < 10000)
}

/** Names of every pokémon of a type, e.g. "fire". */
export async function getPokemonNamesByType(type: string) {
  const data = await getJSON<{ pokemon: { pokemon: NamedResource }[] }>(
    `${API}/type/${type}`,
  )
  return new Set(data.pokemon.map((p) => p.pokemon.name))
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function idFromUrl(url: string) {
  const match = url.match(/\/(\d+)\/?$/)
  return match ? Number(match[1]) : 0
}

/** "mr-mime" -> "Mr Mime" */
export function formatName(name: string) {
  return name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function formatNumber(id: number) {
  return `#${String(id).padStart(4, '0')}`
}

/** Animated sprite when available, falling back to static ones. */
export function getAnimatedSprite(pokemon: Pokemon, shiny = false) {
  const key = shiny ? 'front_shiny' : 'front_default'
  const { sprites } = pokemon
  return (
    sprites.versions?.['generation-v']?.['black-white']?.animated?.[key] ??
    sprites.other?.showdown?.[key] ??
    sprites[key] ??
    getArtwork(pokemon, shiny)
  )
}

export function getArtwork(pokemon: Pokemon, shiny = false) {
  const key = shiny ? 'front_shiny' : 'front_default'
  const { sprites } = pokemon
  return (
    sprites.other?.['official-artwork']?.[key] ??
    sprites.other?.home?.[key] ??
    sprites[key] ??
    MISSINGNO
  )
}

/** Static sprite URL that can be built without fetching the pokémon. */
export function getSpriteUrlById(id: number) {
  return `${SPRITES}/${id}.png`
}

export function getArtworkUrlById(id: number) {
  return `${SPRITES}/other/official-artwork/${id}.png`
}

/** Most recent English pokédex entry, with game line breaks removed. */
export function getEnglishFlavorText(species: PokemonSpecies) {
  const entries = species.flavor_text_entries.filter(
    (entry) => entry.language.name === 'en',
  )
  const entry = entries[entries.length - 1]
  return entry
    ? entry.flavor_text.replace(/[\n\f\r­]+/g, ' ').replace(/\s+/g, ' ')
    : null
}

export function getEnglishGenus(species: PokemonSpecies) {
  return species.genera.find((g) => g.language.name === 'en')?.genus ?? null
}

/** PokeAPI uses decimetres and hectograms. */
export function formatHeight(decimetres: number) {
  return `${(decimetres / 10).toFixed(1)} m`
}

export function formatWeight(hectograms: number) {
  return `${(hectograms / 10).toFixed(1)} kg`
}

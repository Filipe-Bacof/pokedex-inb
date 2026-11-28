'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import TypeBadge from '@/components/TypeBadge'
import { usePokemon } from '@/hooks/usePokemon'
import { IconPokeball } from '@/icons/IconPokeball'
import { IconSparkles, IconVolume } from '@/icons/IconsExtra'
import { IconPlayerTrackNext, IconPlayerTrackPrev } from '@/icons/IconsPrevNext'
import {
  MISSINGNO,
  formatHeight,
  formatName,
  formatWeight,
  getAnimatedSprite,
  getEnglishFlavorText,
  getEnglishGenus,
  getPokemonIndex,
  getSpecies,
  idFromUrl,
  type Pokemon,
  type PokemonIndexEntry,
} from '@/lib/pokeapi'
import { canSpeak, speak } from '@/lib/speech'
import { addToTeam } from '@/lib/team'
import { STAT_LABELS, getStatColor, getTypeBackground } from '@/lib/types'

const FIRST_SEARCH_KEY = 'firstSearch'
const FALLBACK_MAX_ID = 1025

type SpeciesInfo = { name: string; genus: string | null; text: string | null }

function getInitialQuery() {
  const fromUrl = new URLSearchParams(window.location.search).get('pokemon')
  return fromUrl || localStorage.getItem(FIRST_SEARCH_KEY) || '1'
}

/** National number of the pokémon (forms like megas use their species number). */
function getNationalId(pokemon: Pokemon) {
  return pokemon.id < 10000 ? pokemon.id : idFromUrl(pokemon.species.url)
}

export default function Home() {
  // Initial pokémon: ?pokemon= in the URL, then the saved one, then Bulbasaur.
  // (Rendered as "loading" on the server too, so hydration matches.)
  const [query, setQuery] = useState<string | number | null>(() =>
    typeof window === 'undefined' ? null : getInitialQuery(),
  )
  const [inputValue, setInputValue] = useState('')
  const [shiny, setShiny] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [crying, setCrying] = useState(false)
  const [index, setIndex] = useState<PokemonIndexEntry[]>([])
  const [species, setSpecies] = useState<SpeciesInfo | null>(null)
  const [lastId, setLastId] = useState(1)

  const stopSpeechRef = useRef<(() => void) | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const { status, pokemon } = usePokemon(query)
  const maxId = index.length || FALLBACK_MAX_ID
  const notFound = status === 'not-found' || status === 'error'
  const loading = status === 'loading' || status === 'idle'

  // Remember the last valid number, so prev/next still work after "Not Found".
  const currentId = pokemon ? getNationalId(pokemon) : null
  if (currentId !== null && currentId !== lastId) setLastId(currentId)

  // Names for the search suggestions.
  useEffect(() => {
    getPokemonIndex()
      .then(setIndex)
      .catch(() => {})
  }, [])

  const stopSounds = useCallback(() => {
    stopSpeechRef.current?.()
    stopSpeechRef.current = null
    audioRef.current?.pause()
    setSpeaking(false)
    setCrying(false)
  }, [])

  // Stop talking when leaving the page.
  useEffect(
    () => () => {
      stopSpeechRef.current?.()
      audioRef.current?.pause()
    },
    [],
  )

  const navigate = useCallback(
    (next: string | number) => {
      stopSounds()
      setQuery(next)
    },
    [stopSounds],
  )

  // Keep the URL shareable and load the pokédex entry.
  useEffect(() => {
    if (!pokemon) return
    window.history.replaceState(null, '', `/?pokemon=${pokemon.name}`)

    let active = true
    getSpecies(pokemon.species.name)
      .then((data) => {
        if (!active) return
        setSpecies({
          name: pokemon.name,
          genus: getEnglishGenus(data),
          text: getEnglishFlavorText(data),
        })
      })
      .catch(() => {
        if (active) setSpecies({ name: pokemon.name, genus: null, text: null })
      })
    return () => {
      active = false
    }
  }, [pokemon])

  useEffect(() => {
    if (notFound) console.log('⭐ Easter Egg: Missingno!!!!')
  }, [notFound])

  const goTo = useCallback(
    (step: number) => navigate(((lastId - 1 + step + maxId) % maxId) + 1),
    [lastId, maxId, navigate],
  )

  // Arrow keys navigate (unless typing in the search box).
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement
      if (target.closest('input, textarea, select')) return
      if (event.key === 'ArrowLeft') goTo(-1)
      if (event.key === 'ArrowRight') goTo(1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo])

  const currentSpecies = species && pokemon && species.name === pokemon.name
  const description = currentSpecies ? species.text : null
  const genus = currentSpecies ? species.genus : null

  function handleSearch(event: React.FormEvent) {
    event.preventDefault()
    const value = inputValue.trim()
    if (!value) return
    navigate(value)
    setInputValue('')
  }

  function handleSpeak() {
    if (speaking) return stopSounds()
    if (!pokemon || !description) {
      return toast.error('This pokémon has no description.')
    }
    if (!canSpeak()) {
      return toast.error('Your browser does not support speech.')
    }
    stopSounds()
    const intro = genus
      ? `${formatName(pokemon.name)}, the ${genus}.`
      : `${formatName(pokemon.name)}.`
    stopSpeechRef.current = speak(`${intro} ${description}`, () => {
      setSpeaking(false)
      stopSpeechRef.current = null
    })
    setSpeaking(true)
  }

  function handleCry() {
    const url = pokemon?.cries?.latest ?? pokemon?.cries?.legacy
    if (!url) return toast.error('This pokémon has no cry.')
    stopSounds()
    const audio = new Audio(url)
    audio.volume = 0.4
    audio.onended = () => setCrying(false)
    audioRef.current = audio
    setCrying(true)
    audio.play().catch(() => setCrying(false))
  }

  function handleAddToTeam() {
    if (!pokemon) return toast.error("Couldn't save this pokémon.")
    const slot = addToTeam(pokemon.name)
    if (slot === -1) {
      return toast.error('All 6 slots of your team are filled.')
    }
    toast.success(
      `${formatName(pokemon.name)} joined your team (slot ${slot + 1}).`,
    )
  }

  function handleSaveFirst() {
    if (!pokemon) return toast.error("Couldn't save this pokémon.")
    localStorage.setItem(FIRST_SEARCH_KEY, String(pokemon.id))
    toast.success(`${formatName(pokemon.name)} will open first next time.`)
  }

  const lensActive = speaking || crying
  const sprite = pokemon ? getAnimatedSprite(pokemon, shiny) : MISSINGNO
  const background = notFound
    ? '/bg-wild.png'
    : getTypeBackground(pokemon?.types[0]?.type.name)

  return (
    <section className="flex w-full flex-col items-center gap-6 pt-6 md:pt-12 lg:flex-row lg:items-stretch lg:justify-center lg:gap-0">
      {/* LEFT HALF */}
      <div className="flex rounded-l-3xl border-l border-black bg-pokedex-b pl-2 shadow-2xl lg:rounded-r-none">
        <div className="flex w-72 flex-col rounded-l-3xl border border-black bg-pokedex pb-5 sm:w-80">
          <div className="m-3 flex items-start gap-3">
            {/* Blue lens */}
            <div
              className={`h-16 w-16 shrink-0 rounded-full border border-black bg-white p-1 ${
                lensActive ? 'animate-blink2' : ''
              }`}
            >
              <div
                className={`h-full w-full overflow-hidden rounded-full border border-black bg-xs-blue ${
                  lensActive ? 'animate-blink1' : ''
                }`}
              >
                <div
                  className={`relative m-1 h-[calc(100%-0.5rem)] w-[calc(100%-0.5rem)] rounded-full bg-xg-blue ${
                    lensActive ? 'animate-blink3' : ''
                  }`}
                >
                  <div
                    className={`absolute -top-0.5 left-1 h-7 w-7 rounded-full bg-xs-blue ${
                      lensActive ? 'animate-blink1' : ''
                    }`}
                  >
                    <div
                      className={`absolute top-[13%] left-[25%] h-3 w-3 rounded-full bg-xxs-blue ${
                        lensActive ? 'animate-blink4' : ''
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <LightButton
                color="red"
                label={speaking ? 'Stop description' : 'Read description'}
                onClick={handleSpeak}
                active={speaking}
              />
              <LightButton
                color="yellow"
                label="Add to your team"
                onClick={handleAddToTeam}
              />
              <LightButton
                color="green"
                label="Open this pokémon first"
                onClick={handleSaveFirst}
              />
            </div>
          </div>

          {/* Screen */}
          <div className="mx-auto w-[calc(100%-2.5rem)] rounded-md border border-black bg-[#7D8283] pt-1 pr-1">
            <div className="relative rounded-md border-b border-l border-black bg-white px-5 pt-5 pb-9">
              <div className="relative h-36 overflow-hidden rounded-lg border border-black bg-slate-700">
                <Image
                  key={background}
                  className="animate-pop-in object-cover"
                  src={background}
                  alt=""
                  fill
                  sizes="240px"
                  unoptimized
                  priority
                />
                {loading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <IconPokeball className="h-12 w-12 animate-spin text-white/90 drop-shadow" />
                  </div>
                ) : (
                  <Image
                    key={sprite}
                    className={`absolute inset-0 m-auto max-h-28 w-auto animate-pop-in object-contain drop-shadow-lg pixelated ${
                      notFound ? 'h-28' : 'h-24'
                    }`}
                    src={sprite}
                    alt={pokemon ? formatName(pokemon.name) : 'Missingno'}
                    width={96}
                    height={96}
                    unoptimized
                  />
                )}
                {pokemon && (
                  <button
                    type="button"
                    onClick={() => setShiny((value) => !value)}
                    aria-pressed={shiny}
                    title={shiny ? 'Show normal colors' : 'Show shiny colors'}
                    className={`absolute top-1.5 right-1.5 rounded-full p-1 text-sm transition ${
                      shiny
                        ? 'bg-logo-yellow text-black'
                        : 'bg-black/40 text-white hover:bg-black/60'
                    }`}
                  >
                    <IconSparkles />
                    <span className="sr-only">Shiny</span>
                  </button>
                )}
              </div>
              <p
                className="absolute right-3 bottom-2 left-3 truncate text-right font-bold text-gray-700"
                aria-live="polite"
              >
                {loading ? (
                  'Loading...'
                ) : notFound ? (
                  <>
                    <span className="text-gray-500">? - </span>Not Found
                  </>
                ) : (
                  pokemon && (
                    <>
                      <span className="text-gray-500">{pokemon.id} - </span>
                      {formatName(pokemon.name)}
                    </>
                  )
                )}
              </p>
            </div>
          </div>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="mx-auto mt-6 w-[calc(100%-2.5rem)] rounded-md border border-black bg-[#7D8283] pt-1 pr-1"
          >
            <label htmlFor="pokemon-search" className="sr-only">
              Pokémon name or number
            </label>
            <input
              id="pokemon-search"
              className="w-full rounded-md border-b border-l border-black bg-white px-4 py-1.5 text-center placeholder:text-gray-400 focus:outline-none"
              type="search"
              list="pokemon-names"
              autoComplete="off"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Name or Number"
            />
            <datalist id="pokemon-names">
              {index.map((item) => (
                <option key={item.id} value={formatName(item.name)} />
              ))}
            </datalist>
          </form>

          {/* Prev / next */}
          <div className="mx-5 mt-6 flex justify-between gap-4">
            <PadButton label="Previous pokémon" onClick={() => goTo(-1)}>
              <IconPlayerTrackPrev />
            </PadButton>
            <PadButton label="Next pokémon" onClick={() => goTo(1)}>
              <IconPlayerTrackNext />
            </PadButton>
          </div>
        </div>
      </div>

      {/* HINGE (desktop only) */}
      <div className="hidden w-4 flex-col justify-between border-y border-black bg-pokedex-b py-10 lg:flex">
        <div className="h-12 border-y border-black/60 bg-pokedex" />
        <div className="h-12 border-y border-black/60 bg-pokedex" />
      </div>

      {/* RIGHT HALF */}
      <div className="flex w-72 flex-col gap-4 rounded-3xl border border-black bg-pokedex p-4 shadow-2xl sm:w-80 lg:rounded-l-none lg:rounded-r-3xl">
        <div className="min-h-40 rounded-md border-4 border-gray-800 bg-screen-dark p-3 font-pixel text-xl leading-5 text-[#9bf06b] shadow-inner">
          {loading ? (
            <p className="animate-pulse">Searching...</p>
          ) : notFound ? (
            <p>
              ERROR: Data not found.
              <br />
              This pokémon may not exist... yet.
            </p>
          ) : (
            <>
              <p className="mb-1 text-logo-yellow">{genus ?? '...'}</p>
              <p>{description ?? (currentSpecies ? 'No entry.' : '...')}</p>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <InfoTile label="Type">
            <div className="flex flex-wrap justify-center gap-1">
              {pokemon && !notFound
                ? pokemon.types.map((t) => (
                    <TypeBadge key={t.type.name} type={t.type.name} size="sm" />
                  ))
                : '—'}
            </div>
          </InfoTile>
          <InfoTile label="Cry">
            <button
              type="button"
              onClick={handleCry}
              disabled={!pokemon || notFound}
              className="flex items-center gap-1 rounded-md bg-gray-800 px-2 py-0.5 text-white hover:bg-gray-700 disabled:opacity-40"
            >
              <IconVolume /> Play
            </button>
          </InfoTile>
          <InfoTile label="Height">
            {pokemon && !notFound ? formatHeight(pokemon.height) : '—'}
          </InfoTile>
          <InfoTile label="Weight">
            {pokemon && !notFound ? formatWeight(pokemon.weight) : '—'}
          </InfoTile>
        </div>

        <div className="rounded-md border border-black bg-gray-800 p-3 text-white">
          <h2 className="mb-2 text-xs font-bold tracking-widest text-white/60 uppercase">
            Base stats
          </h2>
          <ul className="space-y-1">
            {Object.keys(STAT_LABELS).map((key) => {
              const value =
                pokemon && !notFound
                  ? (pokemon.stats.find((s) => s.stat.name === key)
                      ?.base_stat ?? 0)
                  : 0
              return (
                <li key={key} className="flex items-center gap-2 text-xs">
                  <span className="w-14 shrink-0 text-white/70">
                    {STAT_LABELS[key]}
                  </span>
                  <span className="w-7 text-right font-bold tabular-nums">
                    {value || '—'}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span
                      className={`block h-full rounded-full transition-all duration-500 ${getStatColor(value)}`}
                      style={{
                        width: `${Math.min(100, (value / 180) * 100)}%`,
                      }}
                    />
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <p className="mt-auto hidden text-center text-xs text-white/70 lg:block">
          Tip: use ← → on your keyboard to browse.
        </p>
      </div>
    </section>
  )
}

const LIGHT_COLORS = {
  red: 'border-black bg-red-700 [&>span]:bg-red-500',
  yellow: 'border-black bg-yellow-500 [&>span]:bg-yellow-300',
  green: 'border-black bg-green-700 [&>span]:bg-green-500',
}

function LightButton({
  color,
  label,
  onClick,
  active = false,
}: {
  color: keyof typeof LIGHT_COLORS
  label: string
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`group h-5 w-5 overflow-hidden rounded-full border transition hover:scale-110 active:scale-95 ${
        LIGHT_COLORS[color]
      } ${active ? 'ring-2 ring-white' : ''}`}
    >
      <span className="block h-3.5 w-3.5 rounded-full group-hover:brightness-125" />
    </button>
  )
}

function PadButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <div className="flex-1 rounded-md border border-black bg-gray-800 pt-1 pr-1">
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onClick}
        className="flex h-8 w-full items-center justify-center rounded-md border-b border-l border-black bg-gray-700 text-white transition-transform hover:bg-gray-600 active:translate-x-0.5 active:-translate-y-0.5 active:border-0"
      >
        {children}
      </button>
    </div>
  )
}

function InfoTile({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-md border border-black bg-white/90 p-2 text-center font-semibold text-gray-800">
      <span className="text-[0.65rem] font-bold tracking-widest text-gray-500 uppercase">
        {label}
      </span>
      {children}
    </div>
  )
}

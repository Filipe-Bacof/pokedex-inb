'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import TypeBadge from '@/components/TypeBadge'
import { usePokemon } from '@/hooks/usePokemon'
import { IconPokeball } from '@/icons/IconPokeball'
import { IconExternal, IconPlus, IconVolume, IconX } from '@/icons/IconsExtra'
import {
  formatHeight,
  formatName,
  formatNumber,
  formatWeight,
  getArtwork,
  getEnglishFlavorText,
  getEnglishGenus,
  getSpecies,
} from '@/lib/pokeapi'
import { addToTeam } from '@/lib/team'
import { STAT_LABELS, TYPE_ACCENT, getStatColor } from '@/lib/types'

type PokemonModalProps = {
  name: string | null
  onClose: () => void
}

type SpeciesInfo = { name: string; genus: string | null; text: string | null }

export default function PokemonModal({ name, onClose }: PokemonModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { status, pokemon } = usePokemon(name)
  const [species, setSpecies] = useState<SpeciesInfo | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (name && !dialog.open) dialog.showModal()
    if (!name && dialog.open) dialog.close()
  }, [name])

  useEffect(() => {
    if (!pokemon) return
    let active = true
    getSpecies(pokemon.species.name)
      .then((data) => {
        if (active) {
          setSpecies({
            name: pokemon.name,
            genus: getEnglishGenus(data),
            text: getEnglishFlavorText(data),
          })
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [pokemon])

  const info =
    species && pokemon && species.name === pokemon.name ? species : null
  const mainType = pokemon?.types[0]?.type.name ?? ''
  const total = pokemon?.stats.reduce((sum, s) => sum + s.base_stat, 0) ?? 0

  function handleAdd() {
    if (!pokemon) return
    const slot = addToTeam(pokemon.name)
    if (slot === -1) toast.error('All 6 slots of your team are filled.')
    else toast.success(`${formatName(pokemon.name)} joined your team!`)
  }

  function handleCry() {
    const url = pokemon?.cries?.latest ?? pokemon?.cries?.legacy
    if (!url) return
    const audio = new Audio(url)
    audio.volume = 0.4
    audio.play().catch(() => {})
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        // Clicking on the backdrop closes the modal.
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      aria-labelledby="pokemon-modal-title"
      className="m-auto max-h-[92dvh] w-[min(46rem,94vw)] animate-pop-in overflow-hidden rounded-2xl border border-black bg-slate-900 p-0 text-white shadow-2xl"
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
          <h2
            id="pokemon-modal-title"
            className="flex min-w-0 items-center gap-2 text-xl font-bold md:text-2xl"
          >
            <IconPokeball className="shrink-0 text-red-500" />
            {pokemon ? (
              <>
                <span className="text-white/50">
                  {formatNumber(pokemon.id)}
                </span>
                <span className="truncate">{formatName(pokemon.name)}</span>
              </>
            ) : (
              <span className="h-6 w-40 animate-pulse rounded bg-white/10" />
            )}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-full p-1.5 text-xl text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Close"
            autoFocus
          >
            <IconX />
          </button>
        </header>

        {status === 'not-found' || status === 'error' ? (
          <p className="p-10 text-center text-white/70">
            Couldn&apos;t load this pokémon. Please try again.
          </p>
        ) : !pokemon ? (
          <div className="flex h-80 items-center justify-center">
            <IconPokeball className="h-12 w-12 animate-spin text-red-500" />
          </div>
        ) : (
          <div className="grid scrollbar-thin gap-5 overflow-y-auto p-5 md:grid-cols-[15rem_1fr]">
            {/* Left column */}
            <div className="flex flex-col items-center gap-3">
              <div
                className={`relative aspect-square w-48 rounded-full bg-radial ${
                  TYPE_ACCENT[mainType] ?? 'from-white/20'
                } to-transparent to-70% md:w-full`}
              >
                <Image
                  src={getArtwork(pokemon)}
                  alt={formatName(pokemon.name)}
                  fill
                  sizes="240px"
                  className="object-contain p-2 drop-shadow-xl"
                  unoptimized
                />
              </div>
              <div className="flex gap-1.5">
                {pokemon.types.map((t) => (
                  <TypeBadge key={t.type.name} type={t.type.name} />
                ))}
              </div>
              {info?.genus && (
                <p className="text-sm text-white/60">{info.genus}</p>
              )}
              <div className="flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-logo-yellow px-3 py-2 text-sm font-bold text-logo-shadow hover:brightness-110"
                >
                  <IconPlus /> Add to team
                </button>
                <div className="flex gap-2">
                  <Link
                    href={`/?pokemon=${pokemon.name}`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20"
                  >
                    <IconExternal /> Pokédex
                  </Link>
                  <button
                    type="button"
                    onClick={handleCry}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20"
                    aria-label="Play cry"
                    title="Play cry"
                  >
                    <IconVolume />
                  </button>
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className="flex min-w-0 flex-col gap-4">
              {info?.text && (
                <p className="rounded-lg bg-white/5 p-3 text-sm leading-relaxed text-white/80 italic">
                  {info.text}
                </p>
              )}

              <div className="grid grid-cols-3 gap-2 text-center">
                <Fact label="Height" value={formatHeight(pokemon.height)} />
                <Fact label="Weight" value={formatWeight(pokemon.weight)} />
                <Fact label="Base Exp" value={pokemon.base_experience ?? '—'} />
              </div>

              <section>
                <SectionTitle>Abilities</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {pokemon.abilities.map((a) => (
                    <span
                      key={a.ability.name}
                      className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-sm"
                    >
                      {formatName(a.ability.name)}
                      {a.is_hidden && (
                        <span className="ml-1.5 rounded bg-violet-500/30 px-1 text-[0.65rem] font-bold text-violet-200 uppercase">
                          Hidden
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <SectionTitle>Base stats</SectionTitle>
                <ul className="space-y-1.5">
                  {pokemon.stats.map((s) => (
                    <li
                      key={s.stat.name}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span className="w-16 shrink-0 text-white/60">
                        {STAT_LABELS[s.stat.name] ?? s.stat.name}
                      </span>
                      <span className="w-8 text-right font-bold tabular-nums">
                        {s.base_stat}
                      </span>
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                        <span
                          className={`block h-full rounded-full ${getStatColor(s.base_stat)}`}
                          style={{
                            width: `${Math.min(100, (s.base_stat / 180) * 100)}%`,
                          }}
                        />
                      </span>
                    </li>
                  ))}
                  <li className="flex items-center gap-2 border-t border-white/10 pt-1.5 text-sm">
                    <span className="w-16 shrink-0 text-white/60">Total</span>
                    <span className="w-8 text-right font-bold tabular-nums">
                      {total}
                    </span>
                  </li>
                </ul>
              </section>

              {pokemon.moves.length > 0 && (
                <details className="group rounded-lg bg-white/5">
                  <summary className="cursor-pointer list-none p-3 text-xs font-bold tracking-widest text-white/60 uppercase select-none">
                    <span className="mr-1 inline-block transition-transform group-open:rotate-90">
                      ▸
                    </span>
                    Moves ({pokemon.moves.length})
                  </summary>
                  <div className="flex max-h-48 scrollbar-thin flex-wrap gap-1 overflow-y-auto px-3 pb-3">
                    {pokemon.moves
                      .map((m) => m.move.name)
                      .sort()
                      .map((move) => (
                        <span
                          key={move}
                          className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-xs"
                        >
                          {formatName(move)}
                        </span>
                      ))}
                  </div>
                </details>
              )}
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2 text-xs font-bold tracking-widest text-white/60 uppercase">
      {children}
    </h3>
  )
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-white/5 p-2">
      <div className="text-[0.65rem] font-bold tracking-widest text-white/50 uppercase">
        {label}
      </div>
      <div className="font-semibold">{value}</div>
    </div>
  )
}

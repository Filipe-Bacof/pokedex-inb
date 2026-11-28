'use client'

import { useEffect, useMemo, useState } from 'react'
import PokemonCard, { PokemonCardSkeleton } from '@/components/PokemonCard'
import PokemonModal from '@/components/PokemonModal'
import { IconSearchSm, IconX } from '@/icons/IconsExtra'
import { IconPlayerTrackNext, IconPlayerTrackPrev } from '@/icons/IconsPrevNext'
import {
  getPokemonIndex,
  getPokemonNamesByType,
  normalizeQuery,
  type PokemonIndexEntry,
} from '@/lib/pokeapi'
import { POKEMON_TYPES, TYPE_BADGE } from '@/lib/types'

const PAGE_SIZE = 30

export default function Pokemons() {
  const [index, setIndex] = useState<PokemonIndexEntry[] | null>(null)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [typeNames, setTypeNames] = useState<{
    type: string
    names: Set<string>
  } | null>(null)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    getPokemonIndex()
      .then(setIndex)
      .catch(() => setError(true))
  }, [])

  useEffect(() => {
    if (!type) return
    let active = true
    getPokemonNamesByType(type)
      .then((names) => active && setTypeNames({ type, names }))
      .catch(() => active && setError(true))
    return () => {
      active = false
    }
  }, [type])

  const typeLoading = Boolean(type) && typeNames?.type !== type

  const filtered = useMemo(() => {
    if (!index) return []
    const term = normalizeQuery(search)
    return index.filter((item) => {
      if (type && typeNames?.type === type && !typeNames.names.has(item.name)) {
        return false
      }
      if (!term) return true
      return /^\d+$/.test(term)
        ? String(item.id).startsWith(term)
        : item.name.includes(term)
    })
  }, [index, search, type, typeNames])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  function changePage(nextPage: number) {
    setPage(Math.min(Math.max(1, nextPage), totalPages))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const loading = !index || typeLoading

  return (
    <section className="w-full max-w-6xl pt-6">
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-black/60 bg-3xg-blue/90 p-4 shadow-lg md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search by name or number</span>
          <IconSearchSm className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by name or number..."
            className="w-full rounded-lg border border-black/40 bg-white py-2 pr-3 pl-9 focus:outline-none"
          />
        </label>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="type-filter">
            Filter by type
          </label>
          <select
            id="type-filter"
            value={type}
            onChange={(e) => {
              setType(e.target.value)
              setPage(1)
            }}
            className={`flex-1 rounded-lg border border-black/40 px-3 py-2 font-semibold capitalize md:w-44 ${
              type ? TYPE_BADGE[type] : 'bg-white'
            }`}
          >
            <option value="">All types</option>
            {POKEMON_TYPES.map((t) => (
              <option key={t} value={t} className="bg-white text-black">
                {t}
              </option>
            ))}
          </select>
          {(search || type) && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setType('')
                setPage(1)
              }}
              className="flex items-center gap-1 rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold text-white hover:bg-white/25"
            >
              <IconX /> Clear
            </button>
          )}
        </div>
      </div>

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        total={filtered.length}
        loading={loading}
        onChange={changePage}
      />

      {error ? (
        <p className="my-16 text-center font-semibold">
          Couldn&apos;t reach the PokéAPI. Check your connection and reload the
          page.
        </p>
      ) : (
        <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
          {loading ? (
            Array.from({ length: 12 }, (_, i) => (
              <PokemonCardSkeleton key={i} />
            ))
          ) : visible.length === 0 ? (
            <p className="col-span-full my-16 text-center font-semibold">
              No pokémon found. Try another name or type.
            </p>
          ) : (
            visible.map((item) => (
              <PokemonCard
                key={item.id}
                id={item.id}
                name={item.name}
                onSelect={setSelected}
              />
            ))
          )}
        </div>
      )}

      {!loading && totalPages > 1 && (
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          total={filtered.length}
          onChange={changePage}
        />
      )}

      <PokemonModal name={selected} onClose={() => setSelected(null)} />
    </section>
  )
}

function Pagination({
  page,
  totalPages,
  total,
  loading = false,
  onChange,
}: {
  page: number
  totalPages: number
  total: number
  loading?: boolean
  onChange: (page: number) => void
}) {
  const buttonClass =
    'rounded-lg border border-black/40 bg-logo-yellow px-5 py-2.5 text-logo-shadow shadow hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3"
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(page - 1)}
        disabled={loading || page <= 1}
        aria-label="Previous page"
      >
        <IconPlayerTrackPrev />
      </button>
      <div className="text-center text-sm font-semibold text-logo-shadow">
        {loading ? (
          'Loading...'
        ) : (
          <>
            Page{' '}
            <select
              aria-label="Go to page"
              value={page}
              onChange={(e) => onChange(Number(e.target.value))}
              className="rounded border border-black/30 bg-white px-1"
            >
              {Array.from({ length: totalPages }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>{' '}
            of {totalPages}
            <span className="block text-xs font-normal opacity-70">
              {total} pokémon
            </span>
          </>
        )}
      </div>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(page + 1)}
        disabled={loading || page >= totalPages}
        aria-label="Next page"
      >
        <IconPlayerTrackNext />
      </button>
    </nav>
  )
}

'use client'

import Image from 'next/image'
import { useState } from 'react'
import TypeBadge from '@/components/TypeBadge'
import { usePokemon } from '@/hooks/usePokemon'
import {
  formatName,
  formatNumber,
  getArtworkUrlById,
  getSpriteUrlById,
} from '@/lib/pokeapi'
import { TYPE_ACCENT } from '@/lib/types'

type PokemonCardProps = {
  id: number
  name: string
  onSelect: (name: string) => void
}

export default function PokemonCard({ id, name, onSelect }: PokemonCardProps) {
  const { pokemon } = usePokemon(name)
  const [useArtwork, setUseArtwork] = useState(false)
  const mainType = pokemon?.types[0]?.type.name ?? ''

  return (
    <button
      type="button"
      onClick={() => onSelect(name)}
      className={`group relative flex flex-col items-center overflow-hidden rounded-xl border border-black/60 bg-slate-900/80 bg-linear-to-b to-transparent to-60% p-2 pt-3 text-white shadow-md transition hover:-translate-y-1 hover:shadow-xl ${
        TYPE_ACCENT[mainType] ?? 'from-white/5'
      }`}
    >
      <span className="absolute top-2 left-2.5 text-xs font-bold text-white/50 tabular-nums">
        {formatNumber(id)}
      </span>
      <Image
        className={`h-24 w-24 transition-transform group-hover:scale-110 ${
          useArtwork ? 'p-2' : 'pixelated'
        }`}
        src={useArtwork ? getArtworkUrlById(id) : getSpriteUrlById(id)}
        alt=""
        width={96}
        height={96}
        unoptimized
        loading="lazy"
        onError={() => setUseArtwork(true)}
      />
      <h2 className="w-full truncate text-center font-bold">
        {formatName(name)}
      </h2>
      <div className="mt-1 flex h-5 justify-center gap-1">
        {pokemon ? (
          pokemon.types.map((t) => (
            <TypeBadge key={t.type.name} type={t.type.name} size="sm" />
          ))
        ) : (
          <span className="h-4 w-16 animate-pulse rounded bg-white/10" />
        )}
      </div>
    </button>
  )
}

export function PokemonCardSkeleton() {
  return (
    <div className="flex h-[11.25rem] flex-col items-center gap-2 rounded-xl border border-black/30 bg-slate-900/40 p-3">
      <div className="mt-4 h-20 w-20 animate-pulse rounded-full bg-white/10" />
      <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
      <div className="h-4 w-16 animate-pulse rounded bg-white/10" />
    </div>
  )
}

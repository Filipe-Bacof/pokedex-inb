'use client'

import Image from 'next/image'
import Link from 'next/link'
import TypeBadge from '@/components/TypeBadge'
import { usePokemon } from '@/hooks/usePokemon'
import { IconDelete } from '@/icons/IconDelete'
import { IconPokeball } from '@/icons/IconPokeball'
import { IconCrown, IconPlus } from '@/icons/IconsExtra'
import { formatName, getAnimatedSprite } from '@/lib/pokeapi'
import { TYPE_ACCENT } from '@/lib/types'

type PokeTeamCardProps = {
  name: string | null
  slot: number
  leader?: boolean
  readOnly?: boolean
  onRemove?: () => void
  onMakeLeader?: () => void
}

export default function PokeTeamCard({
  name,
  slot,
  leader = false,
  readOnly = false,
  onRemove,
  onMakeLeader,
}: PokeTeamCardProps) {
  const { pokemon, status } = usePokemon(name)

  if (!name) {
    return <EmptySlot leader={leader} slot={slot} readOnly={readOnly} />
  }

  const mainType = pokemon?.types[0]?.type.name ?? ''
  const accent = TYPE_ACCENT[mainType] ?? 'from-white/5'
  const sprite = pokemon ? getAnimatedSprite(pokemon) : null

  const actions = !readOnly && (
    <div className="flex items-center gap-1">
      {!leader && (
        <button
          type="button"
          onClick={onMakeLeader}
          className="rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-logo-yellow"
          title="Make leader"
          aria-label={`Make ${formatName(name)} the leader`}
        >
          <IconCrown />
        </button>
      )}
      <button
        type="button"
        onClick={onRemove}
        className="rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-red-400"
        title="Remove from team"
        aria-label={`Remove ${formatName(name)} from team`}
      >
        <IconDelete />
      </button>
    </div>
  )

  const types = (
    <div className="flex flex-wrap gap-1">
      {pokemon?.types.map((t) => (
        <TypeBadge
          key={t.type.name}
          type={t.type.name}
          size={leader ? 'lg' : 'sm'}
        />
      ))}
      {status === 'not-found' && (
        <span className="text-xs text-red-300">Unknown pokémon</span>
      )}
    </div>
  )

  if (leader) {
    return (
      <article
        className={`relative flex h-full min-h-[24rem] flex-col rounded-2xl border border-blue-500/70 bg-slate-900/90 bg-linear-to-b to-transparent to-70% p-4 text-white shadow-xl ${accent}`}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="flex items-center gap-1 text-xs font-bold tracking-widest text-logo-yellow uppercase">
              <IconCrown /> Leader
            </p>
            <h2 className="text-3xl font-bold">{formatName(name)}</h2>
          </div>
          {actions}
        </div>
        <div className="relative my-4 flex flex-1 items-center justify-center">
          <IconPokeball className="absolute h-56 w-56 text-red-600/80" />
          {sprite && (
            <Image
              src={sprite}
              alt={formatName(name)}
              width={160}
              height={160}
              unoptimized
              className="relative h-40 w-40 animate-float object-contain drop-shadow-2xl pixelated"
            />
          )}
        </div>
        <div className="flex justify-center">{types}</div>
      </article>
    )
  }

  return (
    <article
      className={`flex h-24 items-center gap-3 rounded-xl border border-blue-500/70 bg-slate-900/90 bg-linear-to-r to-transparent to-60% px-3 text-white shadow-lg ${accent}`}
    >
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
        <IconPokeball className="absolute h-16 w-16 text-black/70" />
        {sprite && (
          <Image
            src={sprite}
            alt=""
            width={56}
            height={56}
            unoptimized
            className="relative h-14 w-14 object-contain pixelated"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg font-semibold">{formatName(name)}</h2>
        {types}
      </div>
      {actions}
    </article>
  )
}

function EmptySlot({
  leader,
  slot,
  readOnly,
}: {
  leader: boolean
  slot: number
  readOnly: boolean
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-900/40 bg-slate-900/15 text-slate-900/60 ${
        leader ? 'h-full min-h-[24rem] flex-col' : 'h-24'
      }`}
    >
      <IconPokeball className={leader ? 'h-40 w-40' : 'h-10 w-10'} />
      <div className={leader ? 'text-center' : ''}>
        <p className="font-extrabold tracking-wide uppercase">
          {leader ? 'Leader slot' : `Slot ${slot + 1}`} · empty
        </p>
        {!readOnly && (
          <Link
            href="/pokemons"
            className="inline-flex items-center gap-1 text-sm font-semibold text-logo-shadow underline-offset-2 hover:underline"
          >
            <IconPlus /> Find a pokémon
          </Link>
        )}
      </div>
    </div>
  )
}

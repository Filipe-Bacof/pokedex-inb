'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { toast } from 'react-toastify'
import PokeTeamCard from '@/components/PokeTeamCard'
import { IconDelete } from '@/icons/IconDelete'
import { IconLink } from '@/icons/IconsExtra'
import {
  TEAM_SIZE,
  type Team,
  clearTeam,
  makeLeader,
  removeFromTeam,
  replaceTeam,
  teamSize,
  useTeam,
} from '@/lib/team'

/** Reads a team shared by link: /team?t=pikachu,charizard */
function parseSharedTeam(search: string): Team | null {
  const param = new URLSearchParams(search).get('t')
  if (!param) return null
  const names = param
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .slice(0, TEAM_SIZE)
  return Array.from({ length: TEAM_SIZE }, (_, i) => names[i] || null)
}

const subscribeToNothing = () => () => {}

export default function TeamPage() {
  const myTeam = useTeam()
  const search = useSyncExternalStore(
    subscribeToNothing,
    () => window.location.search,
    () => '',
  )
  const [dismissed, setDismissed] = useState(false)
  const sharedTeam = useMemo(
    () => (dismissed ? null : parseSharedTeam(search)),
    [dismissed, search],
  )

  const isShared = sharedTeam !== null
  const team = sharedTeam ?? myTeam
  const count = teamSize(team)

  function leaveSharedView() {
    setDismissed(true)
    window.history.replaceState(null, '', '/team')
  }

  function adoptSharedTeam() {
    if (!sharedTeam) return
    replaceTeam(sharedTeam.map((name) => name ?? ''))
    leaveSharedView()
    toast.success('This is your team now!')
  }

  async function copyShareLink() {
    const names = myTeam.map((name) => name ?? '').join(',')
    const url = `${window.location.origin}/team?t=${encodeURIComponent(names)}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied! Send it to your friends.')
    } catch {
      window.prompt('Copy your team link:', url)
    }
  }

  function handleClear() {
    if (window.confirm('Release all pokémon from your team?')) clearTeam()
  }

  return (
    <section className="w-full max-w-4xl pt-6">
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-black/60 bg-3xg-blue/90 p-4 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isShared ? 'Shared team' : 'My team'}
          </h1>
          <p className="text-sm text-white/70">
            {isShared
              ? 'A trainer shared this team with you.'
              : `${count} of ${TEAM_SIZE} pokémon · the first one is the leader`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isShared ? (
            <>
              <button
                type="button"
                onClick={adoptSharedTeam}
                className="rounded-lg bg-logo-yellow px-4 py-2 text-sm font-bold text-logo-shadow hover:brightness-110"
              >
                Use this team
              </button>
              <button
                type="button"
                onClick={leaveSharedView}
                className="rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25"
              >
                Back to my team
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={copyShareLink}
                disabled={count === 0}
                className="flex items-center gap-1.5 rounded-lg bg-logo-yellow px-4 py-2 text-sm font-bold text-logo-shadow hover:brightness-110 disabled:opacity-40"
              >
                <IconLink /> Share team
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={count === 0}
                className="flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-red-600 disabled:opacity-40 disabled:hover:bg-white/15"
              >
                <IconDelete /> Clear
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <PokeTeamCard
          name={team[0]}
          slot={0}
          leader
          readOnly={isShared}
          onRemove={() => removeFromTeam(0)}
        />
        <div className="flex flex-col gap-3">
          {team.slice(1).map((name, i) => (
            <PokeTeamCard
              key={i + 1}
              name={name}
              slot={i + 1}
              readOnly={isShared}
              onRemove={() => removeFromTeam(i + 1)}
              onMakeLeader={() => makeLeader(i + 1)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

'use client'

import { useSyncExternalStore } from 'react'

export const TEAM_SIZE = 6

/** A team always has 6 slots; empty slots are null. */
export type Team = (string | null)[]

const STORAGE_KEY = 'team'
/** Keys used by the first version of the app (one key per slot). */
const LEGACY_KEYS = ['poke1', 'poke2', 'poke3', 'poke4', 'poke5', 'poke6']

const EMPTY_TEAM: Team = Array(TEAM_SIZE).fill(null)

let cachedRaw: string | null | undefined
let cachedTeam: Team = EMPTY_TEAM
const listeners = new Set<() => void>()

function normalize(value: unknown): Team {
  const list = Array.isArray(value) ? value : []
  return Array.from({ length: TEAM_SIZE }, (_, i) =>
    typeof list[i] === 'string' && list[i] ? (list[i] as string) : null,
  )
}

function migrateLegacyTeam() {
  const legacy = LEGACY_KEYS.map((key) => localStorage.getItem(key))
  if (legacy.every((name) => !name)) return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalize(legacy)))
  LEGACY_KEYS.forEach((key) => localStorage.removeItem(key))
}

function readTeam(): Team {
  if (typeof window === 'undefined') return EMPTY_TEAM

  if (localStorage.getItem(STORAGE_KEY) === null) migrateLegacyTeam()

  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === cachedRaw) return cachedTeam

  cachedRaw = raw
  try {
    cachedTeam = normalize(raw ? JSON.parse(raw) : null)
  } catch {
    cachedTeam = EMPTY_TEAM
  }
  return cachedTeam
}

function writeTeam(team: Team) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalize(team)))
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Keeps several open tabs in sync.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useTeam() {
  return useSyncExternalStore(subscribe, readTeam, () => EMPTY_TEAM)
}

/** Adds to the first free slot. Returns the slot index, or -1 if full. */
export function addToTeam(name: string) {
  const team = [...readTeam()]
  const slot = team.indexOf(null)
  if (slot === -1) return -1
  team[slot] = name
  writeTeam(team)
  return slot
}

export function removeFromTeam(slot: number) {
  const team = [...readTeam()]
  team[slot] = null
  writeTeam(team)
}

/** Swaps the pokémon in `slot` with the leader (slot 0). */
export function makeLeader(slot: number) {
  const team = [...readTeam()]
  ;[team[0], team[slot]] = [team[slot], team[0]]
  writeTeam(team)
}

export function replaceTeam(names: string[]) {
  writeTeam(normalize(names))
}

export function clearTeam() {
  writeTeam(EMPTY_TEAM)
}

export function teamSize(team: Team) {
  return team.filter(Boolean).length
}

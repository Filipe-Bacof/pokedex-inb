'use client'

import { useEffect, useState } from 'react'
import { findPokemon, type Pokemon } from '@/lib/pokeapi'

type State =
  | { status: 'idle' | 'loading'; pokemon: null }
  | { status: 'success'; pokemon: Pokemon }
  | { status: 'not-found' | 'error'; pokemon: null }

/** Loads a pokémon by name or number; ignores stale responses. */
export function usePokemon(query: string | number | null | undefined) {
  const [state, setState] = useState<State & { query?: typeof query }>({
    status: 'idle',
    pokemon: null,
  })

  useEffect(() => {
    if (query === null || query === undefined || query === '') return

    let active = true
    findPokemon(query)
      .then((pokemon) => {
        if (!active) return
        setState(
          pokemon
            ? { status: 'success', pokemon, query }
            : { status: 'not-found', pokemon: null, query },
        )
      })
      .catch(() => {
        if (active) setState({ status: 'error', pokemon: null, query })
      })

    return () => {
      active = false
    }
  }, [query])

  if (query === null || query === undefined || query === '') {
    return { status: 'idle', pokemon: null } as State
  }
  // A new query is loading until its own response arrives.
  if (state.query !== query)
    return { status: 'loading', pokemon: null } as State
  return state as State
}

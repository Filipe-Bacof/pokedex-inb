'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  IconChat3Fill,
  IconFileBarGraphFill,
  IconSearch,
  IconTeamFill,
} from '@/icons/IconsHeader'
import { teamSize, useTeam } from '@/lib/team'

const LINKS = [
  { href: '/', label: 'Search', Icon: IconSearch },
  { href: '/pokemons', label: 'Pokémons', Icon: IconFileBarGraphFill },
  { href: '/team', label: 'Team', Icon: IconTeamFill },
  { href: '/profoak', label: 'Prof Oak', Icon: IconChat3Fill },
]

export default function Header() {
  const pathname = usePathname()
  const count = teamSize(useTeam())

  return (
    <header className="fixed z-40 flex h-14 w-full items-center justify-center gap-2 border-b border-black/60 bg-3xg-blue/95 px-2 shadow-md backdrop-blur">
      <Link href="/" aria-label="Home" className="shrink-0">
        <Image
          className="h-auto w-24 md:w-28"
          src="/Pokemon_Logo.png"
          alt="Pokémon"
          width={123}
          height={45}
          priority
        />
      </Link>
      <nav className="flex items-center gap-1 text-logo-yellow">
        {LINKS.map(({ href, label, Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-lg transition-colors md:text-base ${
                active ? 'bg-logo-yellow text-logo-shadow' : 'hover:bg-white/10'
              }`}
            >
              <Icon />
              <span className="hidden font-semibold md:inline">{label}</span>
              {href === '/team' && count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-pokedex px-1 text-[0.6rem] font-bold text-white md:static md:h-5 md:min-w-5 md:text-xs">
                  {count}
                </span>
              )}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}

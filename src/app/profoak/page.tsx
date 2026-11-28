'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { IconExternal } from '@/icons/IconsExtra'
import { IconPlayerTrackNext, IconPlayerTrackPrev } from '@/icons/IconsPrevNext'
import {
  aboutPokedex,
  buttonsInstructions,
  myTeamInstructions,
  pokemonFireRed,
  whoIsFilipe,
} from './profOakSpeeches'

const TOPICS = [
  { label: 'Pokémon Fire Red trivia', lines: pokemonFireRed },
  { label: 'What do the Pokédex buttons do?', lines: buttonsInstructions },
  { label: 'How can I create my team?', lines: myTeamInstructions },
  { label: 'Explain what the Pokédex is', lines: aboutPokedex },
  { label: 'Tell me who Filipe Bacof is', lines: whoIsFilipe },
]

const PORTFOLIO_URL = 'https://portifolio-filipe-bacof.vercel.app'

export default function ProfOak() {
  const [topic, setTopic] = useState(0)
  const [line, setLine] = useState(0)

  const lines = TOPICS[topic].lines
  const isLast = line === lines.length - 1

  function selectTopic(index: number) {
    setTopic(index)
    setLine(0)
  }

  return (
    <section className="grid w-full max-w-4xl items-end gap-4 pt-6 md:grid-cols-[auto_1fr] md:pt-12">
      {/* Prof. Oak: the speech bubble baked into the image is cropped out,
          and the clip-path hides the tail of the bubble next to his head. */}
      <div className="mx-auto h-[20.6rem] w-[11.9rem] overflow-hidden md:h-[24.75rem] md:w-[14.25rem]">
        <Image
          src="/profOakSpeech.png"
          alt="Professor Oak"
          width={190}
          height={450}
          priority
          className="-mt-[7.5rem] w-full md:-mt-[9rem]"
          style={{
            clipPath:
              'polygon(0 0, 59% 0, 59% 35.6%, 100% 35.6%, 100% 100%, 0 100%)',
          }}
        />
      </div>

      <div className="flex flex-col gap-2 md:pb-6">
        <h1 className="mb-1 text-xl font-bold text-logo-shadow">
          Ask Professor Oak
        </h1>
        {TOPICS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => selectTopic(index)}
            aria-pressed={topic === index}
            className={`rounded-lg border px-4 py-2 text-left text-sm font-bold transition ${
              topic === index
                ? 'border-logo-shadow bg-logo-shadow text-logo-yellow'
                : 'border-black/30 bg-logo-yellow/90 text-logo-shadow hover:bg-logo-yellow'
            }`}
          >
            {topic === index ? '▶ ' : ''}
            {item.label}
          </button>
        ))}
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 rounded-lg border border-black/30 bg-white/80 px-4 py-2 text-sm font-bold text-logo-shadow hover:bg-white"
        >
          <IconExternal /> Go to Filipe&apos;s portfolio
        </a>
      </div>

      {/* Game-style dialog box */}
      <div className="md:col-span-2">
        <DialogBox
          key={`${topic}-${line}`}
          text={lines[line]}
          hasNext={!isLast}
          onNext={() =>
            setLine((value) => Math.min(value + 1, lines.length - 1))
          }
        />
        <div className="mt-2 flex items-center justify-between text-logo-shadow">
          <button
            type="button"
            onClick={() => setLine((value) => Math.max(0, value - 1))}
            disabled={line === 0}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold hover:bg-white/30 disabled:opacity-30"
          >
            <IconPlayerTrackPrev /> Back
          </button>
          <span className="text-sm font-semibold tabular-nums">
            {line + 1} / {lines.length}
          </span>
          <button
            type="button"
            onClick={() =>
              setLine((value) => Math.min(value + 1, lines.length - 1))
            }
            disabled={isLast}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold hover:bg-white/30 disabled:opacity-30"
          >
            Next <IconPlayerTrackNext />
          </button>
        </div>
      </div>
    </section>
  )
}

function DialogBox({
  text,
  hasNext,
  onNext,
}: {
  text: string
  hasNext: boolean
  onNext: () => void
}) {
  const [shown, setShown] = useState(0)
  const done = shown >= text.length

  // Typewriter effect, like the games.
  useEffect(() => {
    if (done) return
    const timer = setInterval(() => setShown((value) => value + 1), 28)
    return () => clearInterval(timer)
  }, [done])

  function handleClick() {
    if (!done) setShown(text.length)
    else if (hasNext) onNext()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={done && hasNext ? 'Continue' : 'Show full text'}
      className="relative min-h-28 w-full rounded-xl border-4 border-double border-slate-700 bg-white px-6 py-4 text-left font-pixel text-2xl leading-7 text-slate-800 shadow-[0_6px_0_rgba(0,0,0,0.25)] md:text-3xl md:leading-8"
    >
      <span aria-hidden="true">{text.slice(0, shown)}</span>
      <span className="sr-only" aria-live="polite">
        {text}
      </span>
      {done && hasNext && (
        <span
          aria-hidden="true"
          className="absolute right-4 bottom-2 animate-bounce text-red-600"
        >
          ▼
        </span>
      )}
    </button>
  )
}

import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Inter, VT323 } from 'next/font/google'
import Header from '@/components/Header'
import Toaster from '@/components/Toaster'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const vt323 = VT323({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-vt323',
})

export const metadata: Metadata = {
  title: {
    default: 'Pokédex - Filipe Bacof',
    template: '%s · Pokédex',
  },
  description: 'Consult the Pokédex and build your Pokémon team.',
}

export const viewport: Viewport = {
  themeColor: '#146c94',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${vt323.variable}`}>
      <body className="min-h-dvh font-sans text-slate-900 antialiased">
        <Toaster />
        <Header />
        <main className="flex justify-center overflow-x-hidden px-3 pt-14 pb-10">
          {children}
        </main>
      </body>
    </html>
  )
}

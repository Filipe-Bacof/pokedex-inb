import { TYPE_BADGE } from '@/lib/types'

type TypeBadgeProps = {
  type: string
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: 'px-1.5 py-px text-[0.65rem]',
  md: 'px-2 py-0.5 text-xs',
  lg: 'px-4 py-1 text-sm',
}

export default function TypeBadge({ type, size = 'md' }: TypeBadgeProps) {
  return (
    <span
      className={`inline-block rounded-md border font-bold tracking-wide uppercase ${
        SIZES[size]
      } ${TYPE_BADGE[type] ?? 'border-gray-500 bg-gray-300 text-black'}`}
    >
      {type}
    </span>
  )
}

import * as React from 'react'

type IconProps = React.SVGProps<SVGSVGElement>

function StrokeIcon({ children, ...props }: IconProps) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      height="1em"
      width="1em"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export function IconCrown(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 6l4 6 5-4-2 10H5L3 8l5 4z" />
    </StrokeIcon>
  )
}

export function IconVolume(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M15 8a5 5 0 010 8M17.7 5a9 9 0 010 14M6 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h2l3.5-4.5A.8.8 0 0111 5v14a.8.8 0 01-1.5.5L6 15" />
    </StrokeIcon>
  )
}

export function IconSparkles(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M16 18a2 2 0 012 2 2 2 0 012-2 2 2 0 01-2-2 2 2 0 01-2 2zm0-12a2 2 0 012 2 2 2 0 012-2 2 2 0 01-2-2 2 2 0 01-2 2zM9 18a6 6 0 016-6 6 6 0 01-6-6 6 6 0 01-6 6 6 6 0 016 6z" />
    </StrokeIcon>
  )
}

export function IconLink(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M9 15l6-6M11 6l.5-.5a5 5 0 017 7l-.5.5M13 18l-.4.5a5 5 0 01-7.1-7l.5-.5" />
    </StrokeIcon>
  )
}

export function IconPlus(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 5v14M5 12h14" />
    </StrokeIcon>
  )
}

export function IconExternal(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-6M11 13l9-9M15 4h5v5" />
    </StrokeIcon>
  )
}

export function IconX(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M18 6L6 18M6 6l12 12" />
    </StrokeIcon>
  )
}

export function IconSearchSm(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M10 17a7 7 0 100-14 7 7 0 000 14zM21 21l-6-6" />
    </StrokeIcon>
  )
}

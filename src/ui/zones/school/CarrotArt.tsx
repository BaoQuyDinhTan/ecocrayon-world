import { COPY } from '../../../game/data/copy.vi'

/** One recognizable carrot illustration shared by the three lessons. */
export function CarrotArt({ variant = 'full', fill, showFace = false }: {
  variant?: 'full' | 'outline'
  fill?: string
  showFace?: boolean
}) {
  const face = variant === 'full' || showFace
  const bodyFill = variant === 'full' ? '#f58220' : (fill ?? '#f1e3c6')
  const outline = variant === 'full' ? '#b9520d' : '#b9a687'
  return (
    <svg
      className="carrot-art"
      viewBox="0 0 260 220"
      role="img"
      aria-label={COPY['item.carrot']}
    >
      <path
        d="M111 76c19-8 45-2 58 16 12 17 8 42-6 68-19 35-52 52-88 43-10-3-13-11-9-22 10-29 28-79 45-105Z"
        fill={bodyFill}
        stroke={outline}
        strokeWidth="4"
      />
      {variant === 'full' && (
        <path
          d="M100 96c14 2 25 9 33 20M92 122c16 1 30 8 40 20M84 148c14 0 27 5 37 14"
          fill="none"
          stroke="#d96b14"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
      <path
        d="M113 76c5-18 20-30 40-32 3 16-3 31-19 42M120 70c-2-18-12-31-28-38-7 14-5 30 8 43M112 78c-12-10-16-24-12-39 15 2 26 11 32 26"
        fill="none"
        stroke="#2f7d3a"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {face && (
        <>
          <circle cx="148" cy="107" r="7" fill="#263b2d" />
          <circle cx="177" cy="103" r="7" fill="#263b2d" />
          <path d="M148 128c9 7 19 7 27-1" fill="none" stroke="#263b2d" strokeWidth="4" strokeLinecap="round" />
          <circle cx="134" cy="124" r="7" fill="#f29bb5" opacity=".75" />
          <circle cx="186" cy="120" r="7" fill="#f29bb5" opacity=".75" />
        </>
      )}
    </svg>
  )
}

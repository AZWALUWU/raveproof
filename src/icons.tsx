import type { SVGProps } from 'react'

const lines: Record<string, string[]> = {
  arrowRight: ['M5 12h14', 'M13 6l6 6-6 6'],
  arrowUpRight: ['M7 17L17 7', 'M8 7h9v9'],
  check: ['M4 12.5l5 5L20 6.5'],
  copy: ['M9 9h10v11H9z', 'M5 15V4h10'],
  plus: ['M12 5v14', 'M5 12h14'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v5', 'M14 11v5'],
  pencil: ['M4 20l4.5-1L19 8.5 15.5 5 5 15.5z', 'M13.5 7l3.5 3.5'],
  eye: ['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  eyeOff: ['M3 3l18 18', 'M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 4', 'M6.6 6.7A16.6 16.6 0 0 0 2 12s3.6 7 10 7c1.6 0 3.1-.4 4.4-1', 'M9.9 9.9a3 3 0 0 0 4.2 4.2'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4-4'],
  sparkle: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z', 'M19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z'],
  download: ['M12 4v11', 'M7 11l5 5 5-5', 'M5 20h14'],
  play: ['M8 5.5v13l10.5-6.5z'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  inbox: ['M4 13l2.5-7.5h11L20 13v6H4z', 'M4 13h5l1.5 3h3L15 13h5'],
  wall: ['M4 4h7v9H4z', 'M13 4h7v5h-7z', 'M13 11h7v9h-7z', 'M4 15h7v5H4z'],
  form: ['M6 3h12v18H6z', 'M9 8h6', 'M9 12h6', 'M9 16h4'],
  chart: ['M4 20V4', 'M4 20h16', 'M8 16v-5', 'M12 16V8', 'M16 16v-8'],
  settings: ['M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z'],
  lock: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  mail: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  clock: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M12 8v4.5l3 2'],
  globe: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M3 12h18', 'M12 3c3 3 3 15 0 18', 'M12 3c-3 3-3 15 0 18'],
  code: ['M8 7l-5 5 5 5', 'M16 7l5 5-5 5', 'M13.5 5l-3 14'],
  users: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21c0-3.8 3.1-6 7-6s7 2.2 7 6', 'M16 3.5a4 4 0 0 1 0 7.4', 'M17.5 15.2c2.6.6 4.5 2.6 4.5 5.8'],
  bolt: ['M13 2L4 14h7l-1 8 10-13h-7z'],
  refresh: ['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 4v4h4', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 20v-4h-4'],
  quote: ['M9.5 6C6 7 4 10 4 14v4h6v-6H7c.2-2 1.2-3.4 3.2-4.2z', 'M19 6c-3.5 1-5.5 4-5.5 8v4h6v-6h-3c.2-2 1.2-3.4 3.2-4.2z'],
  shield: ['M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6z', 'M9 12l2.2 2.2L15.5 10'],
  logout: ['M10 4H5v16h5', 'M14 8l4 4-4 4', 'M18 12H9'],
  layers: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5', 'M3 17l9 5 9-5'],
}

const filled: Record<string, string> = {
  star: 'M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z',
  heart: 'M12 20.5S3.5 15.2 3.5 9.3A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.7c0 5.9-8.5 11.2-8.5 11.2z',
  playFill: 'M8 5.2v13.6L19 12z',
  starHalf: 'M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17z',
}

export type IconName = keyof typeof lines | keyof typeof filled

export function Icon({ name, size = 18, className, ...rest }: { name: IconName; size?: number; className?: string } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  const isFilled = name in filled
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false"
      className={className} fill={isFilled ? 'currentColor' : 'none'} stroke={isFilled ? 'none' : 'currentColor'}
      strokeWidth={isFilled ? undefined : 2} strokeLinecap="round" strokeLinejoin="round" {...rest}
    >
      {isFilled ? <path d={filled[name]} /> : lines[name].map((d, i) => <path key={i} d={d} />)}
    </svg>
  )
}

export function Stars({ value, size = 15, className = '' }: { value: number; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(n => (
        <Icon key={n} name="star" size={size} className={n <= value ? 'opacity-100' : 'opacity-20'} />
      ))}
    </span>
  )
}

export function Logo({ className = '', mark = true }: { className?: string; mark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display font-extrabold tracking-tight ${className}`}>
      {mark && (
        <span className="grad-bg inline-grid h-8 w-8 place-items-center rounded-[10px] text-ink shadow-[0_6px_20px_-6px_rgba(255,61,110,0.7)]" aria-hidden="true">
          <Icon name="heart" size={15} />
        </span>
      )}
      <span>Raveproof<span className="grad-text">.</span></span>
    </span>
  )
}

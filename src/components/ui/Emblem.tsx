/** Sun rising behind the mountain – adapted from the Muntigunung logo emblem. */
export function Emblem({ className = '', title }: { className?: string; title?: string }) {
  const rays = Array.from({ length: 13 }, (_, i) => -90 + (i - 6) * 13)
  return (
    <svg viewBox="0 0 120 80" className={className} role={title ? 'img' : 'presentation'} aria-label={title}>
      <ellipse cx="60" cy="40" rx="58" ry="38" fill="#FBF6EF" stroke="currentColor" strokeWidth="3" />
      <g stroke="#B98A47" strokeWidth="2.2" strokeLinecap="round" opacity=".9">
        {rays.map((a) => {
          const r = (a * Math.PI) / 180
          return <line key={a} x1={60 + Math.cos(r) * 14} y1={46 + Math.sin(r) * 14} x2={60 + Math.cos(r) * 32} y2={46 + Math.sin(r) * 32} />
        })}
      </g>
      <path d="M8 58 L44 30 Q60 20 76 30 L112 58 Q60 86 8 58Z" fill="currentColor" />
      <circle cx="60" cy="46" r="9" fill="#FBF6EF" />
      <circle cx="60" cy="46" r="5" fill="#B98A47" />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <Emblem className="h-9 w-auto text-maroon" />
      <span className="text-[17px] leading-none font-extrabold tracking-[0.14em] text-maroon">MUNTIGUNUNG</span>
    </span>
  )
}

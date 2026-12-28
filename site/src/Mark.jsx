/**
 * The Proofmark mark: a P whose bowl is a hallmark punch, a ring struck with one
 * proof-red point. The letter takes the text color; the point is always Proof Red.
 * Geometry from mtblck/proofmark brand/mark.svg.
 */
export function Mark({ size = 24, className = 'pm-mark' }) {
  return (
    <svg className={className} width={(size * 163.8) / 200} height={size} viewBox="0 0 163.8 200" aria-hidden="true">
      <g transform="translate(-44 -28)">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M44,28h91.8c39.76,0 72,32.24 72,72c0,39.76 -32.24,72 -72,72h-47.8v56h-44zM107.8,100c0,15.46 12.54,28 28,28c15.46,0 28,-12.54 28,-28c0,-15.46 -12.54,-28 -28,-28c-15.46,0 -28,12.54 -28,28z"
        />
        <circle cx="135.8" cy="100" r="12" fill="var(--color-point)" />
      </g>
    </svg>
  )
}

/**
 * One punch mark, the ring and its struck point, as on the plate. `struck` false
 * draws the blank die: the ring only, for an area the change didn't need.
 */
export function Punch({ size = 40, struck = true, className = '' }) {
  return (
    <svg className={`pm-punch ${className}`} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="15.5" fill="none" stroke="currentColor" strokeWidth="9" />
      {struck && <circle className="pm-punch-point" cx="20" cy="20" r="5" fill="var(--color-point)" />}
    </svg>
  )
}

/**
 * A small hallmark row: one punch per review area, struck where `on` lists the area.
 * The echo of the hero plate on the quieter sections. Its label says which are struck.
 */
export function MiniRow({ areas, on, size = 16, label }) {
  return (
    <span className="pm-minirow" role="img" aria-label={label}>
      {areas.map((a) => (
        <Punch key={a.key} size={size} struck={on.includes(a.key)} className={on.includes(a.key) ? '' : 'is-blank'} />
      ))}
    </span>
  )
}

import { useState } from 'react'
import { AREAS } from './data.js'
import { Punch } from './Mark.jsx'

/**
 * The hallmark plate: one die per review area. The areas the example PR needed are
 * struck one after another as the page opens (CSS, staggered by --i); the rest stay
 * blank. Pointing at a die, focusing it or tapping it names the area and what it checks
 * in the caption under the plate.
 */
export function Plate() {
  const last = AREAS.findLast((a) => a.struck).key
  const [current, setCurrent] = useState(last)
  const area = AREAS.find((a) => a.key === current)
  let order = 0
  return (
    <figure className="pm-plate" aria-labelledby="pm-plate-cap">
      <ul className="pm-dies">
        {AREAS.map((a) => (
          <li key={a.key}>
            <button
              type="button"
              className={`pm-die${a.struck ? ' is-struck' : ''}`}
              style={{ '--i': a.struck ? order++ : 0 }}
              aria-pressed={a.key === current}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setCurrent(a.key)}
              onFocus={() => setCurrent(a.key)}
              onClick={() => setCurrent(a.key)}
            >
              <Punch size={44} struck={a.struck} />
              <span className="pm-die-name">{a.short}</span>
              <span className="pm-sr">{a.struck ? ', struck' : ', left blank'}</span>
            </button>
          </li>
        ))}
      </ul>
      <figcaption id="pm-plate-cap" className="pm-plate-cap" aria-live="polite">
        <span className="pm-plate-state">{area.struck ? 'Struck' : 'Left blank'}</span>
        <b>{area.name}.</b> {area.cap}
      </figcaption>
    </figure>
  )
}

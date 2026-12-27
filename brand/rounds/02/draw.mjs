// Proofmark, round 2: sketch 4 (the P whose bowl is the punch mark) and
// sketch 7 (the wordmark whose first o is the punch mark), drawn properly in colour.
//   LOGOWRIGHT=<path to logowright/skills/logo> node draw.mjs
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
const LW = process.env.LOGOWRIGHT
const { loadFont, text, svg, write, rect, lockup, poly } = await import(join(LW, 'scripts/brand.mjs'))
const { union, subtract, bounds, solid, C } = await import(join(LW, 'scripts/geometry.mjs'))
const here = dirname(fileURLToPath(import.meta.url))
const out = (f) => join(here, f)

// Ink for the letters, proof red for the struck point, paper behind.
const K = { ink: '#1c2130', red: '#d23f2a', paper: '#f6f3ec' }

// The P on a 256 grid. s: stem width, R: bowl radius, c: counter radius, dot: struck point.
// The bowl's top meets the stem's top flat, so the P starts square and ends round.
function P({ s = 44, R = 72, c = 34, dot = 14, h = 200, clip = 0 }) {
  const x0 = 44, y0 = 28, cx = x0 + s + R - s * 0.55, cy = y0 + R
  let letter = subtract(union(rect(x0, y0, s, h), C(cx, cy, R).d, rect(x0 + s / 2, y0, cx - x0 - s / 2, 2 * R)), C(cx, cy, c).d)
  const point = C(cx, cy, dot).d
  // clip: cut the top-left and bottom-left corners like a hallmark's tablet.
  if (clip) letter = subtract(letter, poly([[x0 - 1, y0 - 1], [x0 + clip, y0 - 1], [x0 - 1, y0 + clip]]), poly([[x0 - 1, y0 + h + 1], [x0 + clip, y0 + h + 1], [x0 - 1, y0 + h - clip]]))
  return { letter, point }
}
const variants = [
  ['A', 'sketch 4 as it was, a thinner ring than stem', { s: 44, R: 72, c: 34, dot: 14 }],
  ['B', 'ring and stem the same weight', { s: 44, R: 72, c: 28, dot: 12 }],
  ['C', 'B with the hallmark tablet\'s clipped corners', { s: 44, R: 72, c: 28, dot: 12, clip: 16 }],
]
const trimBody = (parts) => {
  const b = bounds(union(parts.letter, parts.point)), pad = 0
  const body = (ink, red) => `<g transform="translate(${-b.x} ${-b.y})"><path d="${parts.letter}" fill="${ink}" fill-rule="evenodd"/><path d="${parts.point}" fill="${red}"/></g>`
  return { b, body }
}
const files = []
for (const [id, , opt] of variants) {
  const { b, body } = trimBody(P(opt))
  write(out(`mark-${id}.svg`), svg({ w: b.w, h: b.h, title: 'Proofmark', body: body(K.ink, K.red) }))
  write(out(`mark-${id}-dark.svg`), svg({ w: b.w, h: b.h, title: 'Proofmark', body: body(K.paper, K.red) }))
  files.push(out(`mark-${id}.svg`))
}

// Wordmark 7 in three faces from the shortlist: the first o becomes the punch mark.
const faces = [['Bricolage Grotesque', 600], ['Rethink Sans', 600], ['Fraunces', 600]]
for (const [i, [fam, wt]] of faces.entries()) {
  const font = await loadFont(fam, wt)
  const word = (str) => { const t = text(font, str, { size: 120, tracking: -0.01 }); return { ...t, d: solid(t.d) } }
  const all = word('proofmark'), pre = word('pr'), upto = word('pro'), ch = word('o')
  const x1 = pre.width, x2 = upto.width
  const rest = subtract(all.d, rect(x1 + 1, -400, x2 - x1 - 2, 800))
  const r = ch.bbox.h / 2, cx = x1 + (x2 - x1) / 2, cy = ch.bbox.y1 + r
  const ring = subtract(C(cx, cy, r).d, C(cx, cy, r * 0.5).d), point = C(cx, cy, r * 0.24).d
  const b = bounds(union(rest, ring))
  const body = (ink) => `<g transform="translate(${-b.x} ${-b.y})"><path d="${union(rest, ring)}" fill="${ink}" fill-rule="evenodd"/><path d="${point}" fill="${K.red}"/></g>`
  const n = i + 1
  write(out(`wordmark-${n}.svg`), svg({ w: b.w, h: b.h, title: 'Proofmark', body: body(K.ink) }))
  write(out(`wordmark-${n}-dark.svg`), svg({ w: b.w, h: b.h, title: 'Proofmark', body: body(K.paper) }))
  files.push(out(`wordmark-${n}.svg`))
  // Horizontal lockup: mark B beside the plain word in the same face.
  const m = trimBody(P(variants[1][2]))
  const l = lockup({ mark: { body: m.body(K.ink, K.red), w: m.b.w, h: m.b.h }, font, name: 'proofmark', color: K.ink, tracking: -0.01, capRatio: 0.5 })
  write(out(`lockup-${n}.svg`), svg({ w: l.w, h: l.h, title: 'Proofmark', body: l.body }))
  files.push(out(`lockup-${n}.svg`))
}
execFileSync('node', [join(LW, 'scripts/render.mjs'), ...files, '--sheet', out('round-2.png'), '--title', 'Proofmark · round 2 · marks A–C, then wordmark and lockup per face (Bricolage, Rethink Sans, Fraunces)', '--bg', K.paper], { stdio: 'inherit' })

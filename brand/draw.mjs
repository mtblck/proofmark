// Proofmark, the locked logo (round 2: mark 2 and wordmark 6).
// The mark is a P whose bowl is a hallmark punch: a ring struck with a proof-red point.
// The wordmark is "proofmark" in Rethink Sans 600 with its first o struck the same way.
//   LOGOWRIGHT=<path to logowright/skills/logo> node draw.mjs
//   node $LOGOWRIGHT/scripts/export.mjs brand.json
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const LW = process.env.LOGOWRIGHT
const { loadFont, text, svg, write, rect, place } = await import(join(LW, 'scripts/brand.mjs'))
const { union, subtract, bounds, solid, C } = await import(join(LW, 'scripts/geometry.mjs'))
const here = dirname(fileURLToPath(import.meta.url))
const out = (f) => join(here, f)

const K = { ink: '#1c2130', red: '#d23f2a', paper: '#f6f3ec', steel: '#dfe2e6' }

// ── The mark, on a 256 grid ──
// Stem 44 wide and 200 tall from (44, 28). Bowl radius 72, counter 28, so the
// ring is 44, the same as the stem. The struck point is radius 12 on the bowl's centre.
const S = 44, R = 72, CR = 28, DOT = 12, X0 = 44, Y0 = 28, H = 200
const CX = X0 + S + R - S * 0.55, CY = Y0 + R
const letter = subtract(union(rect(X0, Y0, S, H), C(CX, CY, R).d, rect(X0 + S / 2, Y0, CX - X0 - S / 2, 2 * R)), C(CX, CY, CR).d)
const point = C(CX, CY, DOT).d
const mb = bounds(union(letter, point))
const markBody = (ink, red = K.red) => `<g transform="translate(${-mb.x} ${-mb.y})"><path d="${letter}" fill="${ink}" fill-rule="evenodd"/><path d="${point}" fill="${red}"/></g>`
const mark = (ink, red) => ({ body: markBody(ink, red), w: mb.w, h: mb.h })
write(out('mark.svg'), svg({ w: mb.w, h: mb.h, title: 'Proofmark', body: markBody(K.ink) }))
write(out('mark-dark.svg'), svg({ w: mb.w, h: mb.h, title: 'Proofmark', body: markBody(K.paper) }))
write(out('mark-black.svg'), svg({ w: mb.w, h: mb.h, title: 'Proofmark', body: markBody('#000', '#000') }))
// Favicon: the dark mark on an ink tile, so it holds in light and dark tabs.
const fs = 0.74 * 256 / Math.max(mb.w, mb.h)
write(out('favicon.svg'), svg({ w: 256, h: 256, title: 'Proofmark', body: `<rect width="256" height="256" rx="56" fill="${K.ink}"/>` + place(markBody(K.paper), 128 - (mb.w * fs) / 2, 128 - (mb.h * fs) / 2, fs) }))

// ── The wordmark ──
const font = await loadFont('Rethink Sans', 600)
const TRACK = -0.01
function wordmark(size, x = 0, y = 0) {
  const w = (s) => { const t = text(font, s, { size, tracking: TRACK, x, y }); return { ...t, d: solid(t.d) } }
  const all = w('proofmark'), pre = w('pr'), upto = w('pro'), ch = w('o')
  // The o's outline sits between the end of "pr" and the end of "pro".
  const x1 = x + pre.width, x2 = x + upto.width
  const rest = subtract(all.d, rect(x1 + 1, y - 4 * size, x2 - x1 - 2, 8 * size))
  const r = ch.bbox.h / 2, cx = ch.bbox.x1 + pre.width + ch.bbox.w / 2, cy = ch.bbox.y1 + r
  return { ink: union(rest, subtract(C(cx, cy, r).d, C(cx, cy, r * 0.5).d)), red: C(cx, cy, r * 0.24).d, capHeight: all.capHeight, xHeight: all.xHeight }
}
const wm = wordmark(120)
const wb = bounds(wm.ink)
const wordBody = (ink, red = K.red) => `<g transform="translate(${-wb.x} ${-wb.y})"><path d="${wm.ink}" fill="${ink}" fill-rule="evenodd"/><path d="${wm.red}" fill="${red}"/></g>`
write(out('wordmark.svg'), svg({ w: wb.w, h: wb.h, title: 'Proofmark', body: wordBody(K.ink) }))
write(out('wordmark-dark.svg'), svg({ w: wb.w, h: wb.h, title: 'Proofmark', body: wordBody(K.paper) }))
write(out('wordmark-black.svg'), svg({ w: wb.w, h: wb.h, title: 'Proofmark', body: wordBody('#000', '#000') }))

// ── Lockups: the mark with the wordmark, x-height centred on the bowl ──
function lock(layout, ink, red) {
  const m = mark(ink, red)
  if (layout === 'horizontal') {
    // The word's x-height spans the bowl's counter-to-ring height: 0.5 of the mark.
    const s = (0.5 * m.h) / ((wm.xHeight / 120) * 120) , ww = wb.w * s, wh = wb.h * s, gap = 0.3 * m.h
    // Baseline of the word sits on the bowl's bottom (y = 2R from the mark top).
    const baseY = 2 * R, wordTop = baseY - (0 - wb.y) * s
    const top = Math.min(0, wordTop), h = Math.max(m.h, wordTop + wh) - top
    return { w: m.w + gap + ww, h, body: place(m.body, 0, -top) + place(wordBody(ink, red), m.w + gap, wordTop - top, s) }
  }
  const s = (0.92 * m.w * 2.2) / wb.w, ww = wb.w * s, wh = wb.h * s, gap = 0.22 * m.h, w = Math.max(m.w, ww)
  return { w, h: m.h + gap + wh, body: place(m.body, (w - m.w) / 2, 0) + place(wordBody(ink, red), (w - ww) / 2, m.h + gap, s) }
}
for (const layout of ['horizontal', 'stacked']) {
  for (const [suffix, ink, red] of [['', K.ink, K.red], ['-dark', K.paper, K.red], ['-black', '#000', '#000']]) {
    const l = lock(layout, ink, red)
    write(out(`logo-${layout}${suffix}.svg`), svg({ w: l.w, h: l.h, title: 'Proofmark', body: l.body }))
  }
}

// Proofmark, round 1: nine sketches on a 3 × 3 grid, in black.
// Rows: symbol, lettermark, wordmark. Columns: weirdness 2, 3, 4.
//   LOGOWRIGHT=<path to logowright/skills/logo> node draw.mjs
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
const LW = process.env.LOGOWRIGHT
const { loadFont, text, svg, write, rect, poly, circle } = await import(join(LW, 'scripts/brand.mjs'))
const { union, subtract, intersect, bounds, transform, solid, bar, C } = await import(join(LW, 'scripts/geometry.mjs'))

const here = dirname(fileURLToPath(import.meta.url))
const out = (f) => join(here, f)
const font = await loadFont('Bricolage Grotesque', 600)
const word = (str, size = 120, x = 0, y = 0) => { const t = text(font, str, { size, x, y }); return { ...t, d: solid(t.d) } }
// A clipped-corner tablet, the outline hallmarks are struck in.
const tablet = (x, y, w, h, c) => poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]])
// The punch mark: a ring with a struck centre.
const punch = (cx, cy, r) => union(subtract(C(cx, cy, r).d, C(cx, cy, r * 0.56).d), C(cx, cy, r * 0.24).d)
// Replace the letter at index i of a word with shape(cx, cy, r).
function swap(str, i, shape, size = 120) {
  const all = word(str, size), pre = word(str.slice(0, i), size), upto = word(str.slice(0, i + 1), size), ch = word(str[i], size)
  const x1 = i ? pre.width : 0, x2 = upto.width, top = -ch.xHeight - 2
  const rest = subtract(all.d, rect(x1 + 1, -400, x2 - x1 - 2, 800))
  const r = ch.bbox.h / 2, cx = x1 + (x2 - x1) / 2, cy = ch.bbox.y1 + r
  return union(rest, shape(cx, cy, r))
}
const cells = []

// 1 · Symbol · 2: the hallmark itself, a tablet with the punch mark struck through it.
cells.push(subtract(tablet(24, 52, 208, 152, 30), punch(128, 128, 54)))

// 2 · Symbol · 3: a touchstone: a dark slab with the one bright streak an assayer rubs on it.
{
  const stone = transform(rect(28, 60, 200, 136, 52), { rotate: -10, about: [128, 128] })
  const streak = poly([[72, 150], [186, 98], [192, 112], [80, 164]])
  cells.push(subtract(stone, streak))
}

// 3 · Symbol · 4: the punch caught striking: tool above, its mark below, two sparks.
{
  const tool = union(rect(104, 16, 48, 96, 6), poly([[104, 112], [152, 112], [140, 140], [116, 140]]))
  const mark = punch(128, 196, 44)
  const sparks = union(bar(70, 150, 52, 136, 10), bar(186, 150, 204, 136, 10))
  cells.push(union(tool, mark, sparks))
}

// 4 · Lettermark · 2: a P whose bowl is the punch mark.
{
  const stem = rect(44, 28, 44, 200, 4), bowl = C(140, 100, 72)
  cells.push(union(subtract(union(stem, bowl.d, rect(66, 28, 74, 144)), C(140, 100, 34).d), C(140, 100, 14).d))
}

// 5 · Lettermark · 3: a P whose bowl is an assay seal with a scalloped rim.
{
  const n = 14, scallops = Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return circle(140 + 62 * Math.cos(a), 100 + 62 * Math.sin(a), 16) })
  const seal = union(C(140, 100, 64).d, ...scallops)
  cells.push(union(rect(44, 28, 44, 200, 4), subtract(seal, C(140, 100, 30).d)))
}

// 6 · Lettermark · 4: the face of a punch, with its P cut in reverse, as punches are.
{
  const face = tablet(36, 88, 184, 148, 26), shank = poly([[92, 16], [164, 16], [178, 88], [78, 88]])
  // A reversed P: stem on the right, bowl opening to the left.
  const stem = rect(150, 108, 30, 110, 3), bowl = subtract(union(C(126, 140, 32).d, rect(126, 108, 30, 64)), C(126, 140, 12).d)
  cells.push(union(shank, subtract(face, union(stem, bowl))))
}

// 7 · Wordmark · 2: "proofmark" with its first o struck as the punch mark.
cells.push(swap('proofmark', 2, (cx, cy, r) => punch(cx, cy, r)))

// 8 · Wordmark · 3: the two o's as two marks, struck solid and struck open.
{
  const a = swap('proofmark', 2, (cx, cy, r) => C(cx, cy, r).d)
  const all = word('proofmark'), pre = word('pro'), upto = word('proo'), ch = word('o')
  const rest = subtract(a, rect(pre.width + 1, -400, upto.width - pre.width - 2, 800))
  const r = ch.bbox.h / 2
  cells.push(union(rest, subtract(C(pre.width + (upto.width - pre.width) / 2, ch.bbox.y1 + r, r).d, C(pre.width + (upto.width - pre.width) / 2, ch.bbox.y1 + r, r * 0.5).d)))
}

// 9 · Wordmark · 4: "proof" set plain, "mark" struck out of a tilted tablet beside it.
{
  const p = word('proof'), m = word('mark', 120, p.width + 40)
  const tb = tablet(p.width + 22, m.bbox.y1 - 22, m.width + 34, m.bbox.h + 44, 14)
  cells.push(union(p.d, transform(subtract(tb, m.d), { rotate: -6, about: [p.width + 40 + m.width / 2, m.bbox.y1 + m.bbox.h / 2] })))
}

cells.forEach((d, i) => {
  const b = bounds(d), pad = 2
  write(out(`${i + 1}.svg`), svg({ w: b.w + pad * 2, h: b.h + pad * 2, title: `Proofmark sketch ${i + 1}`, body: `<path d="${d}" fill="#000" fill-rule="evenodd" transform="translate(${pad - b.x} ${pad - b.y})"/>` }))
})
execFileSync('node', [join(LW, 'scripts/render.mjs'), ...cells.map((_, i) => out(`${i + 1}.svg`)), '--sheet', out('round-1.png'), '--rows', 'Symbol,Lettermark,Wordmark', '--cols', 'Weirdness 2,Weirdness 3,Weirdness 4', '--title', 'Proofmark · round 1 · nine unrefined sketches, pick one to three', '--mono'], { stdio: 'inherit' })

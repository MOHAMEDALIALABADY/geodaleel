export function parseDuration(iso) {
  const [, d = 0, h = 0, m = 0, s = 0] = iso.match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?/) ?? []
  return +d * 86400 + +h * 3600 + +m * 60 + +s
}

const toSeconds = (t) => t.split(':').reduce((n, part) => n * 60 + Number(part), 0)

/** Chapter lines in a description: "02:17 Title" or "02:17 - 03:28 Title". Fewer than 3 is not a chapter list. */
export function parseChapters(description) {
  const out = []
  for (const line of description.split('\n')) {
    const m = line.match(/^\W*((?:\d{1,2}:)?\d{1,2}:\d{2})(?:\s*[-–—]?\s*(?:\d{1,2}:)?\d{1,2}:\d{2})?\s*[-–—:|)\]]*\s*(.+)$/)
    if (!m || /https?:/.test(m[2])) continue
    const title = m[2].trim()
    out.push([toSeconds(m[1]), title.length > 90 ? `${title.slice(0, 89)}…` : title])
  }
  return out.length >= 3 ? out : []
}

// Joins data/esri-raw.json (facts read from YouTube) with data/esri-picks.txt (our choices)
// and the steps in data/esri-steps.txt (from chapters) and data/esri-read.txt (from the video itself) into src/data/esri.json.
// New facts: add a record to esri-raw.json, then a line to esri-picks.txt, then run `npm run data:build`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const raw = new Map(JSON.parse(readFileSync('data/esri-raw.json', 'utf8')).map((v) => [v.id, v]))
const secs = (s) => s.split(':').reduce((a, b) => a * 60 + Number(b), 0)
const own = {}
const how = {}
const tip = {}
for (const file of ['data/esri-steps.txt', 'data/esri-read.txt']) {
  let id
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue
    if (line.startsWith('@')) {
      const [name, way] = line.slice(1).split('|')
      id = name
      own[id] = []
      how[id] = way ?? 'stops'
      if (!['stops', 'read', 'part', 'seen'].includes(how[id])) throw new Error(`${id}: unknown review kind ${way}`)
      continue
    }
    const [at, ar, en] = line.split('|')
    if (!ar || (line[0] !== '!' && !en)) throw new Error(`Bad line for ${id}: ${line}`)
    if (line.startsWith('!')) tip[id] = { ar: at.slice(1), en: ar }
    else own[id].push({ at: Number(at), ar, en })
  }
}
const seen = new Set()
const out = []
for (const line of readFileSync('data/esri-picks.txt', 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue
  const [id, flow, ar] = line.split('|')
  const v = raw.get(id)
  if (!v) throw new Error(`No facts for ${id}`)
  if (seen.has(id)) throw new Error(`Listed twice: ${id}`)
  seen.add(id)
  const chapters = v.chapters.map(([t, title]) => [secs(t), title.trim()]).filter(([t, title], i, a) => title && t < v.seconds && (i === 0 || t > a[i - 1][0]))
  out.push({ id, cc: v.cc, channel: v.channel, flow, ar, title: v.title, seconds: v.seconds, year: Number(v.date.slice(0, 4)), chapters: chapters.length >= 3 ? chapters : [], ...(own[id] && { own: own[id], how: how[id], ...(tip[id] && { tip: tip[id] }) }) })
}
for (const [id, steps] of Object.entries(own)) {
  const v = out.find((x) => x.id === id)
  if (!v) throw new Error(`Steps for a video that is not listed: ${id}`)
  for (const s of steps) if (how[id] === 'stops' ? !v.chapters.some(([at]) => at === s.at) : !(s.at < v.seconds)) throw new Error(`${id}: bad time ${s.at}`)
}
const world = JSON.parse(readFileSync('data/esri-countries.json', 'utf8'))
const listed = new Set(world.countries.map((c) => c.cc))
for (const v of out) if (!listed.has(v.cc)) throw new Error(`No country ${v.cc} for ${v.id}`)
// Flags come from the MIT licensed circle-flags package, as text so they ship inside the bundle.
const flags = Object.fromEntries([...world.countries, ...world.none].map(({ cc }) => [cc, readFileSync(`node_modules/circle-flags/flags/${cc.toLowerCase()}.svg`, 'utf8').trim()]))
mkdirSync('src/data', { recursive: true })
writeFileSync('src/data/esri.json', JSON.stringify({ ...world, flags, videos: out }))
console.log(`${out.length} videos, ${new Set(out.map((v) => v.cc)).size} places, ${out.filter((v) => v.chapters.length).length} with chapters, ${Object.keys(own).length} with their own steps`)

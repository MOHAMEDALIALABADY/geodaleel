// Joins data/videos.json (facts from YouTube) with data/sources.json (our topic and level)
// and data/taxonomy.json (tag rules) into the index the site reads.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const read = (p) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url), 'utf8'))
const { fetchedAt, videos } = read('videos.json')
const sources = read('sources.json')
const { topics, entities } = read('taxonomy.json')

const rules = entities.map((e) => ({
  id: e.id,
  yes: new RegExp(e.match, 'i'),
  no: e.not ? new RegExp(e.not, 'i') : null,
}))
const hit = (rule, text) => rule.yes.test(text) && !(rule.no && rule.no.test(text))

const topicIds = new Set(topics.map((t) => t.id))
const index = []
for (const [id, [topic, level]] of Object.entries(sources)) {
  const v = videos[id]
  if (!v) {
    console.warn(`skip ${id}: no metadata, run "npm run data:refresh"`)
    continue
  }
  if (!topicIds.has(topic)) throw new Error(`${id}: unknown topic "${topic}"`)
  // A tag keeps its evidence: -1 means the title, otherwise the second where a chapter names it.
  const tags = {}
  for (const rule of rules) {
    if (hit(rule, v.title)) tags[rule.id] = -1
    else {
      const chapter = v.chapters.find(([, text]) => hit(rule, text))
      if (chapter) tags[rule.id] = chapter[0]
    }
  }
  index.push({ id, topic, level, ...v, arabic: /[؀-ۿ]/.test(v.title), tags })
}

const used = new Set(index.flatMap((v) => Object.keys(v.tags)))
mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true })
writeFileSync(
  new URL('../src/data/index.json', import.meta.url),
  JSON.stringify({
    fetchedAt,
    topics,
    entities: entities.filter((e) => used.has(e.id)).map(({ id, kind, ar, en }) => ({ id, kind, ar, en })),
    videos: index,
  }),
)
console.log(`index: ${index.length} videos, ${used.size} tags, ${index.filter((v) => !Object.keys(v.tags).length).length} untagged`)

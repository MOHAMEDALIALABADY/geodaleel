// Refreshes data/videos.json for every id in data/sources.json using the YouTube Data API v3.
// Usage: YOUTUBE_API_KEY=... npm run data:refresh
import { readFileSync, writeFileSync } from 'node:fs'
import { parseChapters, parseDuration } from './youtube.mjs'

const key = process.env.YOUTUBE_API_KEY
if (!key) {
  console.error('YOUTUBE_API_KEY is not set. See README.md, "Updating the data".')
  process.exit(1)
}

const path = (p) => new URL(`../data/${p}`, import.meta.url)
const ids = Object.keys(JSON.parse(readFileSync(path('sources.json'), 'utf8')))
const before = JSON.parse(readFileSync(path('videos.json'), 'utf8')).videos
const videos = {}

for (let i = 0; i < ids.length; i += 50) {
  const query = new URLSearchParams({
    part: 'snippet,contentDetails,statistics',
    id: ids.slice(i, i + 50).join(','),
    maxResults: '50',
    key,
  })
  const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?${query}`)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(`YouTube API ${res.status}: ${body.error?.message ?? 'unknown error'}`)
  }
  for (const item of (await res.json()).items) {
    videos[item.id] = {
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      published: item.snippet.publishedAt.slice(0, 10),
      seconds: parseDuration(item.contentDetails.duration),
      views: Number(item.statistics.viewCount ?? 0),
      chapters: parseChapters(item.snippet.description),
    }
  }
}

const gone = ids.filter((id) => !videos[id])
for (const id of gone) console.warn(`unavailable on YouTube: ${id} (${before[id]?.title ?? 'new id'})`)
// A mostly empty answer means something is wrong upstream, so keep the last good file.
if (gone.length > ids.length / 4) throw new Error(`${gone.length} of ${ids.length} videos missing, file left unchanged`)

writeFileSync(
  path('videos.json'),
  JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), videos }, null, 1) + '\n',
)
console.log(`updated ${Object.keys(videos).length} videos`)

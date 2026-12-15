import { solutions, type Solution } from '../content/solutions'

/** Folds Arabic spelling variants so "الأخطاء" and "اخطاء" compare equal. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

const STOP = new Set(
  normalize('في من على الى عن مع هذا هذه كل ما لا لم هو هي انا نحن عند بعد قبل او ثم كيف اريد ابغى احتاج عندي عندنا the a an to of in on for and or is are i we my our how with it').split(' '),
)

/** Strips the article and common one-letter prefixes, never below three letters. */
const stem = (w: string) => {
  const s = w.replace(/^(وال|بال|كال|فال|لل|ال)/, '')
  return s.length >= 3 ? s : w
}

export const tokens = (text: string) =>
  normalize(text)
    .split(' ')
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem)

const same = (a: string, b: string) => {
  if (a === b) return true
  const [short, long] = a.length < b.length ? [a, b] : [b, a]
  return short.length >= 4 && long.startsWith(short)
}

const fields = solutions.map((s) => ({
  solution: s,
  weighted: [
    [3, tokens(s.keywords)],
    [2, tokens(`${s.title.ar} ${s.title.en} ${s.tools.join(' ')}`)],
    [1, tokens(`${s.summary.ar} ${s.summary.en}`)],
  ] as [number, string[]][],
}))

export interface Match {
  solution: Solution
  score: number
  words: string[]
}

export function match(query: string): Match[] {
  const q = [...new Set(tokens(query))]
  if (!q.length) return []
  // A word that fits many solutions says little, so rarer words count for more.
  const rarity = new Map(
    q.map((w) => {
      const n = fields.filter((f) => f.weighted.some(([, list]) => list.some((k) => same(w, k)))).length
      return [w, Math.log(1 + fields.length / (n || 1))]
    }),
  )
  return fields
    .map(({ solution, weighted }) => {
      let score = 0
      const words: string[] = []
      for (const w of q) {
        const best = weighted.find(([, list]) => list.some((k) => same(w, k)))
        if (best) {
          score += best[0] * rarity.get(w)!
          words.push(w)
        }
      }
      return { solution, score, words }
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
}

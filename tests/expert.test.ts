import { describe, expect, it } from 'vitest'
import { depth } from '../src/content/depth'
import { guides } from '../src/content/guides'
import { assess, questions } from '../src/content/maturity'
import { solutions } from '../src/content/solutions'
import { accuracy, fromUtm, numbers, parseErrors, readings, sampleSize, scaleRules, toUtm, wilson } from '../src/lib/geo'
import { match } from '../src/lib/match'
import reference from './utm.json'

const ids = new Set(solutions.map((s) => s.id))

describe('utm', () => {
  it('matches PROJ within a millimetre both ways', () => {
    for (const [lon, lat, zone, e, n] of reference) {
      const u = toUtm({ lon, lat })
      expect(u.zone).toBe(zone)
      expect(Math.hypot(u.e - e, u.n - n)).toBeLessThan(0.001)
      if (lat < 0) continue
      const p = fromUtm(e, n, zone)
      expect(Math.hypot(p.lon - lon, p.lat - lat)).toBeLessThan(1e-8)
    }
  })
})

describe('coordinate reading', () => {
  it('spots swapped latitude and longitude', () => {
    expect(readings(24.7136, 46.6753)[0]).toMatchObject({ kind: 'swapped', likely: true, zone: 38 })
    expect(readings(46.6753, 24.7136)[0]).toMatchObject({ kind: 'geographic', likely: true })
  })
  it('lists the zones a UTM pair could belong to', () => {
    const r = readings(669459.6, 2734271.7)
    expect(r.filter((x) => x.kind === 'utm')).toHaveLength(5)
    expect(r.find((x) => x.zone === 38)!.point.lon).toBeCloseTo(46.6753, 4)
  })
  it('spots northing given first', () => expect(readings(2734271.7, 669459.6)[0].kind).toBe('utm-swapped'))
  it('spots Web Mercator', () => expect(readings(5195870, 2840000)[0].kind).toBe('mercator'))
  it('reads numbers as people paste them', () => {
    expect(numbers('٤٦٫٦٧٥٣ , ٢٤٫٧١٣٦')).toEqual([46.6753, 24.7136])
    expect(numbers('669,459.62 2,734,271.67')).toEqual([669459.62, 2734271.67])
    expect(numbers('24.7136,46.6753')).toEqual([24.7136, 46.6753])
  })
})

describe('accuracy', () => {
  it('computes RMSE and adds survey error in quadrature', () => {
    const a = accuracy([[3, 4], [-3, -4], [3, -4], [-3, 4]], 12)!
    expect([a.rx, a.ry, a.rh, a.total, a.biased]).toEqual([3, 4, 5, 13, false])
  })
  it('tells a shift from noise', () => {
    expect(accuracy([[1, 0.1], [1.1, -0.1], [0.9, 0], [1, 0.05]])!.biased).toBe(true)
  })
  it('parses both line formats and reports bad lines', () => {
    expect(parseErrors('0.1 -0.2\n\n10 20 9 18\nabc')).toEqual({ errors: [[0.1, -0.2], [1, 2]], bad: [4] })
  })
})

describe('sampling and scale', () => {
  it('matches the textbook sample size', () => {
    expect(sampleSize(1e9, 0.5, 0.05)).toBe(385)
    expect(sampleSize(1000, 0.5, 0.05)).toBe(278)
    expect(sampleSize(10, 0.5, 0.05)).toBe(10)
  })
  it('gives a non-zero upper bound when no errors were found', () => {
    const [lo, hi] = wilson(0, 100)
    expect(lo).toBe(0)
    expect(hi).toBeCloseTo(0.037, 3)
  })
  it('applies NMAS on each side of 1:20,000', () => {
    expect(scaleRules(12000).nmas).toBeCloseTo(10.16, 2)
    expect(scaleRules(24000).nmas).toBeCloseTo(12.19, 2)
  })
})

describe('expert content', () => {
  it('covers every solution, with no strays', () => expect(new Set(Object.keys(depth))).toEqual(ids))
  it('has no dead ends in the decision guides', () => {
    for (const g of guides) {
      const seen = new Set<string>()
      const walk = (key: string) => {
        expect(g.asks[key], `${g.id}/${key}`).toBeDefined()
        seen.add(key)
        for (const { to } of g.asks[key].choices) typeof to === 'string' ? walk(to) : expect(ids.has(to.solution), to.solution).toBe(true)
      }
      walk(g.start)
      expect(seen.size).toBe(Object.keys(g.asks).length)
    }
  })
  it('scores maturity from 0 to 100 and puts risk first', () => {
    const all = (n: number) => Object.fromEntries(questions.map((x) => [x.id, n]))
    expect(assess(all(0)).score).toBe(0)
    expect(assess(all(3))).toMatchObject({ score: 100, priorities: [] })
    expect(assess(all(0)).priorities.every((p) => p.risk === 3)).toBe(true)
    expect(questions.every((x) => ids.has(x.solution))).toBe(true)
  })
  it.each([
    ['الطبقات بينها إزاحة', 'crs-shift'], ['مخططات أوتوكاد', 'cad-bim'], ['الخدمات بطيئة', 'slow-services'],
    ['تعطل السيرفر', 'disaster-recovery'], ['تجمع مياه الأمطار', 'flood-spots'], ['أي ملف هو النهائي', 'which-version'],
    ['شبكة السيول', 'network-trace'], ['اختيار أفضل موقع', 'site-selection'], ['من يملك صلاحية المشاركة', 'access-control'],
    ['slow maps', 'slow-services'], ['datum shift', 'crs-shift'],
  ])('%s -> %s', (q, id) => expect(match(q)[0]?.solution.id).toBe(id))
})

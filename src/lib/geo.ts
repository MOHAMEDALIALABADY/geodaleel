/** UTM on the WGS 84 ellipsoid with the Krüger series (sub-millimetre inside a zone). */
const a = 6378137
const f = 1 / 298.257223563
const n = f / (2 - f)
const A = (a / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64)
const k0 = 0.9996
const e = Math.sqrt(f * (2 - f))
const alpha = [n / 2 - (2 * n ** 2) / 3 + (5 * n ** 3) / 16, (13 * n ** 2) / 48 - (3 * n ** 3) / 5, (61 * n ** 3) / 240]
const beta = [n / 2 - (2 * n ** 2) / 3 + (37 * n ** 3) / 96, n ** 2 / 48 + n ** 3 / 15, (17 * n ** 3) / 480]
const rad = Math.PI / 180

export interface Point { lon: number; lat: number }

export const zoneOf = (lon: number) => Math.min(60, Math.floor((lon + 180) / 6) + 1)
const meridian = (zone: number) => zone * 6 - 183

export function toUtm({ lon, lat }: Point, zone = zoneOf(lon)) {
  const phi = lat * rad
  const lam = (lon - meridian(zone)) * rad
  const s = Math.sin(phi)
  const t = Math.sinh(Math.atanh(s) - e * Math.atanh(e * s))
  const xi = Math.atan2(t, Math.cos(lam))
  const eta = Math.atanh(Math.sin(lam) / Math.sqrt(1 + t * t))
  let x = eta
  let y = xi
  alpha.forEach((c, i) => {
    const j = 2 * (i + 1)
    x += c * Math.cos(j * xi) * Math.sinh(j * eta)
    y += c * Math.sin(j * xi) * Math.cosh(j * eta)
  })
  return { zone, e: 500000 + k0 * A * x, n: k0 * A * y + (lat < 0 ? 10000000 : 0) }
}

export function fromUtm(east: number, north: number, zone: number): Point {
  const y = north / (k0 * A)
  const x = (east - 500000) / (k0 * A)
  let xi = y
  let eta = x
  beta.forEach((c, i) => {
    const j = 2 * (i + 1)
    xi -= c * Math.sin(j * y) * Math.cosh(j * x)
    eta -= c * Math.cos(j * y) * Math.sinh(j * x)
  })
  const tp = Math.sin(xi) / Math.hypot(Math.sinh(eta), Math.cos(xi))
  let t = tp
  for (let i = 0; i < 6; i++) {
    const s = Math.sinh(e * Math.atanh((e * t) / Math.sqrt(1 + t * t)))
    const ti = t * Math.sqrt(1 + s * s) - s * Math.sqrt(1 + t * t)
    t += ((tp - ti) / Math.sqrt(1 + ti * ti)) * ((1 + (1 - e * e) * t * t) / ((1 - e * e) * Math.sqrt(1 + t * t)))
  }
  return { lat: Math.atan(t) / rad, lon: meridian(zone) + Math.atan2(Math.sinh(eta), Math.cos(xi)) / rad }
}

/** Rectangle around the Kingdom, so it also takes in strips of its neighbours. */
export const inKsa = ({ lon, lat }: Point) => lon >= 34.4 && lon <= 55.7 && lat >= 16.3 && lat <= 32.2

export interface Reading { kind: 'geographic' | 'swapped' | 'utm' | 'utm-swapped' | 'mercator'; point: Point; zone: number; likely: boolean }

const KSA_ZONES = [36, 37, 38, 39, 40]

/** Every way a bare pair of numbers could be read. UTM numbers alone never say which zone they belong to. */
export function readings(x: number, y: number): Reading[] {
  const out: Reading[] = []
  const add = (kind: Reading['kind'], point: Point, zone = zoneOf(point.lon)) => out.push({ kind, point, zone, likely: inKsa(point) })
  if (Math.abs(x) <= 180 && Math.abs(y) <= 90) add('geographic', { lon: x, lat: y })
  if (Math.abs(y) <= 180 && Math.abs(x) <= 90 && x !== y) add('swapped', { lon: y, lat: x })
  if (out.length) return out.sort((p, q) => +q.likely - +p.likely)
  const utm = (east: number, north: number, kind: 'utm' | 'utm-swapped') => {
    if (east < 100000 || east > 900000 || north < 0 || north > 9400000) return
    for (const zone of KSA_ZONES) add(kind, fromUtm(east, north, zone), zone)
  }
  utm(x, y, 'utm')
  if (!out.some((r) => r.likely)) utm(y, x, 'utm-swapped')
  if (Math.abs(x) < 20037509 && Math.abs(y) < 20037509) {
    const p = { lon: x / a / rad, lat: (2 * Math.atan(Math.exp(y / a)) - Math.PI / 2) / rad }
    if (inKsa(p)) add('mercator', p)
  }
  return out.sort((p, q) => +q.likely - +p.likely)
}

export interface Accuracy { n: number; mx: number; my: number; rx: number; ry: number; rh: number; total: number; max: number; biased: boolean }

/** RMSE from error pairs. `survey` is the RMSE of the checkpoints themselves, added in quadrature as ASPRS Edition 2 asks. */
export function accuracy(errors: [number, number][], survey = 0): Accuracy | null {
  const c = errors.length
  if (c < 2) return null
  const mean = (i: 0 | 1) => errors.reduce((s, v) => s + v[i], 0) / c
  const rms = (i: 0 | 1) => Math.sqrt(errors.reduce((s, v) => s + v[i] ** 2, 0) / c)
  const [mx, my, rx, ry] = [mean(0), mean(1), rms(0), rms(1)]
  const rh = Math.hypot(rx, ry)
  // A mean several standard errors from zero is a shift, not noise.
  const sd = (i: 0 | 1, m: number) => Math.sqrt(errors.reduce((s, v) => s + (v[i] - m) ** 2, 0) / (c - 1))
  const far = (m: number, s: number) => Math.abs(m) > (3 * s) / Math.sqrt(c) && Math.abs(m) > rh * 0.2
  return { n: c, mx, my, rx, ry, rh, total: Math.hypot(rh, survey), max: Math.max(...errors.map((v) => Math.hypot(...v))), biased: far(mx, sd(0, mx)) || far(my, sd(1, my)) }
}

const latin = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g, '.')

/** Reads numbers from free text. Understands Arabic digits and thousands separators inside one number. */
export const numbers = (text: string) =>
  (latin(text).replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1').match(/[-+]?\d+(?:\.\d+)?/g) ?? []).map(Number)

/** One check point per line: "dx dy", or "measuredE measuredN trueE trueN". */
export function parseErrors(text: string): { errors: [number, number][]; bad: number[] } {
  const errors: [number, number][] = []
  const bad: number[] = []
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) return
    const v = (latin(line).match(/[-+]?\d+(?:\.\d+)?/g) ?? []).map(Number)
    if (v.length === 2) errors.push([v[0], v[1]])
    else if (v.length === 4) errors.push([v[0] - v[2], v[1] - v[3]])
    else bad.push(i + 1)
  })
  return { errors, bad }
}

const Z = 1.959964

/** Sample size to estimate an error rate within ±margin at 95%, with finite population correction. */
export function sampleSize(population: number, expected: number, margin: number) {
  const n0 = (Z ** 2 * expected * (1 - expected)) / margin ** 2
  return Math.min(population, Math.ceil(n0 / (1 + (n0 - 1) / population)))
}

/** Wilson 95% interval for an observed error rate. */
export function wilson(bad: number, count: number): [number, number] {
  const p = bad / count
  const d = 1 + Z ** 2 / count
  const mid = (p + Z ** 2 / (2 * count)) / d
  const half = (Z * Math.sqrt((p * (1 - p)) / count + Z ** 2 / (4 * count ** 2))) / d
  return [Math.max(0, mid - half), Math.min(1, mid + half)]
}

/** Map scale rules of thumb. NMAS 1947 tolerance and Tobler's pixel rule. */
export const scaleRules = (denominator: number) => ({
  nmas: (denominator * 0.0254) / (denominator < 20000 ? 30 : 50),
  pixel: denominator / 2000,
  line: denominator * 0.0005,
})

export interface RoiInput {
  tasks: number
  before: number
  after: number
  rate: number
  running: number
  setup: number
}
export interface RoiResult {
  hours: number
  gross: number
  net: number
  /** Months to recover the setup cost, or null when the plan never pays back. */
  payback: number | null
  firstYear: number
}

export function parseRoi(raw: Record<keyof RoiInput, string>): RoiInput | null {
  const out = {} as RoiInput
  for (const key of Object.keys(raw) as (keyof RoiInput)[]) {
    const text = raw[key].trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace('٫', '.')
    const n = Number(text)
    if (text === '' || !Number.isFinite(n) || n < 0) return null
    out[key] = n
  }
  return out.tasks > 0 && out.before > 0 ? out : null
}

export function roi(i: RoiInput): RoiResult {
  const hours = (i.tasks * (i.before - i.after)) / 60
  const gross = hours * i.rate
  const net = gross - i.running
  return {
    hours,
    gross,
    net,
    payback: net > 0 ? i.setup / net : null,
    firstYear: net * 12 - i.setup,
  }
}

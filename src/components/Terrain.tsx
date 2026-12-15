import { contourDensity } from 'd3-contour'
import { useMemo, useState } from 'react'
import { useApp, useWidth } from '../lib/app'
import { clock, levels, topics, videos } from '../lib/data'
import type { Level, Video } from '../lib/types'

export type View = 'time' | 'length' | 'level'

const year = (v: Video) => {
  const [y, m, d] = v.published.split('-').map(Number)
  return y + (m - 1 + d / 31) / 12
}
const first = Math.floor(Math.min(...videos.map(year)))
const last = Math.ceil(Math.max(...videos.map(year)))
const order: Level[] = ['beginner', 'intermediate', 'advanced']
const minutes = [1, 3, 10, 30, 120]
const log = (s: number) => Math.log(s / 60 / minutes[0]) / Math.log(130)

/** Position along the horizontal axis, 0 to 1. */
function along(view: View, v: Video, n: number) {
  if (view === 'time') return (year(v) - first) / (last - first)
  if (view === 'length') return log(v.seconds)
  return (order.indexOf(v.level) + 0.5 + (((n * 0.618) % 1) - 0.5) * 0.7) / 3
}

/**
 * The index drawn as a topographic sheet. Every point is one video; contour height is how many
 * videos sit close together, so peaks show where material is dense and flats show gaps.
 */
export function Terrain({ view }: { view: View }) {
  const { t, lang, open } = useApp()
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const rtl = lang === 'ar'
  const narrow = width < 560
  const label = narrow ? 96 : 150
  const row = narrow ? 27 : 30
  const height = topics.length * row
  const plot = Math.max(0, width - label)
  const pad = 14

  const points = useMemo(
    () =>
      videos.map((v, n) => {
        const f = pad + along(view, v, n) * (plot - pad * 2)
        return {
          v,
          x: rtl ? plot - f : label + f,
          y: (topics.findIndex((x) => x.id === v.topic) + 0.5) * row + (((n * 0.382) % 1) - 0.5) * row * 0.4,
        }
      }),
    [view, plot, label, rtl, row],
  )

  const contours = useMemo(() => {
    if (plot <= 0) return []
    const density = contourDensity<(typeof points)[number]>()
      .x((p) => p.x)
      .y((p) => p.y)
      .size([width, height])
      .cellSize(4)
      .bandwidth(narrow ? 15 : 22)
    // Levels are closer together at the low end, so one very dense topic does not flatten the rest.
    // The library documents contours().max, but its type package leaves it out.
    const { max } = (density as unknown as { contours: (p: typeof points) => { max: number } }).contours(points)
    return density.thresholds(Array.from({ length: 11 }, (_, i) => max * ((i + 1) / 12) ** 1.9))(points)
  }, [points, width, height, plot, narrow])

  const ticks: [number, string][] =
    view === 'time'
      ? Array.from({ length: last - first }, (_, i) => [i / (last - first), narrow ? `'${String(first + i).slice(2)}` : String(first + i)])
      : view === 'length'
        ? minutes.map((m) => [log(m * 60), t(`${m} د`, `${m} min`)])
        : order.map((l, i) => [(i + 0.5) / 3, t(levels[l])])
  const tickX = (f: number) => (rtl ? plot - pad - f * (plot - pad * 2) : label + pad + f * (plot - pad * 2))
  const active = hover === null ? null : points[hover]

  return (
    <figure className="terrain" ref={ref}>
      {plot > 0 && (
        <svg width={width} height={height + 26} role="img" aria-label={t(`خريطة كثافة لعدد ${videos.length} فيديو حسب الموضوع. القائمة الكاملة في صفحة الفيديوهات.`, `Density map of ${videos.length} videos by topic. The full list is on the Videos page.`)}>
          <clipPath id="sheet"><rect x={rtl ? 0 : label} width={plot} height={height} /></clipPath>
          <rect className="sheet" x={rtl ? 0 : label} width={plot} height={height} />
          <g clipPath="url(#sheet)">
            {contours.map((c, i) => (
              <path key={i} className="contour" d={toPath(c.coordinates)} style={{ strokeWidth: i % 4 === 3 ? 1.6 : 0.8 }} />
            ))}
          </g>
          {topics.map((x, i) => (
            <text key={x.id} className="row-label" x={rtl ? width : 0} y={(i + 0.5) * row} dominantBaseline="central" textAnchor="start" direction={rtl ? 'rtl' : 'ltr'}>
              {t(x)}
            </text>
          ))}
          {ticks.map(([f, text]) => (
            <g key={text}>
              <line className="tick" x1={tickX(f)} x2={tickX(f)} y1={height} y2={height + 6} />
              <text className="tick-label" x={tickX(f)} y={height + 19} textAnchor="middle">{text}</text>
            </g>
          ))}
          {points.map(({ v, x, y }, i) => (
            <g key={v.id} className={v.chapters.length ? 'pt full' : 'pt'} style={{ transform: `translate(${x}px, ${y}px)` }} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onClick={() => open(v.id)}>
              <circle r="11" className="target" />
              <circle r={hover === i ? 6.5 : 4} className="dot" />
            </g>
          ))}
        </svg>
      )}
      {active && (
        <div className="tip" style={{ top: active.y, left: Math.min(Math.max(active.x, 130), width - 130) }}>
          <b dir="auto">{active.v.title}</b>
          <small><bdi>{active.v.channel}</bdi> · <bdi>{active.v.published.slice(0, 4)}</bdi> · <bdi>{clock(active.v.seconds)}</bdi></small>
        </div>
      )}
      <figcaption>
        <span className="key full" /> {t('بفصول زمنية', 'with chapters')}
        <span className="key" /> {t('بلا فصول', 'no chapters')}
        <span className="key line" /> {t('خطوط الارتفاع تعني كثافة الفيديوهات', 'contour height is video density')}
      </figcaption>
    </figure>
  )
}

const toPath = (polygons: number[][][][]) =>
  polygons.map((p) => p.map((ring) => `M${ring.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}Z`).join('')).join('')

export function ViewSwitch({ view, set }: { view: View; set: (v: View) => void }) {
  const { t } = useApp()
  const all: [View, string][] = [
    ['time', t('سنة النشر', 'Year')],
    ['length', t('المدة', 'Length')],
    ['level', t('المستوى', 'Level')],
  ]
  return (
    <div className="seg" role="group" aria-label={t('رتّب الخريطة حسب', 'Arrange the map by')}>
      {all.map(([id, name]) => (
        <button key={id} aria-pressed={view === id} onClick={() => set(id)}>{name}</button>
      ))}
    </div>
  )
}

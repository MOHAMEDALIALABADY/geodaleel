import { useMemo, useState } from 'react'
import { VideoRow } from '../components/bits'
import { useApp, useWidth } from '../lib/app'
import { clock, entities, entityById, videos } from '../lib/data'

const shared = (a: string, b: string) => videos.filter((v) => a in v.tags && b in v.tags)
const count = (id: string) => videos.filter((v) => id in v.tags).length

export function KnowledgeMap({ id }: { id?: string }) {
  const { t } = useApp()
  const [ref, width] = useWidth<HTMLDivElement>()
  const center = entityById.get(id ?? '') ?? entityById.get('pro') ?? entities[0]
  const [edge, setEdge] = useState<string | null>(null)
  const narrow = width < 620

  const around = useMemo(
    () =>
      entities
        .filter((e) => e.id !== center.id)
        .map((e) => ({ e, n: shared(center.id, e.id).length }))
        .filter((x) => x.n)
        .sort((a, b) => b.n - a.n)
        .slice(0, narrow ? 8 : 14),
    [center, narrow],
  )
  const height = narrow ? 440 : 540
  const cx = width / 2
  const cy = height / 2
  // Two alternating rings keep long labels from touching.
  const nodes = around.map((a, i) => {
    const angle = (i / around.length) * Math.PI * 2 - Math.PI / 2
    const ring = around.length > 7 && i % 2 ? 0.66 : 1
    return { ...a, x: cx + Math.cos(angle) * (cx - (narrow ? 58 : 100)) * ring, y: cy + Math.sin(angle) * (cy - 48) * ring }
  })
  const top = around[0]?.n ?? 1
  const links = nodes.flatMap((a, i) => nodes.slice(i + 1).filter((b) => shared(a.e.id, b.e.id).length > 1).map((b) => [a, b] as const))
  const list = edge ? shared(center.id, edge) : videos.filter((v) => center.id in v.tags)

  return (
    <>
      <h1>{t('خريطة المعرفة', 'Knowledge map')}</h1>
      <p className="lead">{t('اختر أداة أو مفهومًا ليصبح مركز الخريطة. الرقم هو عدد الفيديوهات التي تجمعه بالمركز.', 'Pick a tool or concept to make it the centre. The number is how many videos link it to the centre.')}</p>
      <label className="field">
        <span>{t('مركز الخريطة', 'Centre')}</span>
        <select value={center.id} onChange={(e) => (location.hash = `#/map/${e.target.value}`)}>
          {(['tool', 'concept'] as const).map((k) => (
            <optgroup key={k} label={k === 'tool' ? t('أدوات', 'Tools') : t('مفاهيم', 'Concepts')}>
              {entities.filter((e) => e.kind === k).map((e) => <option key={e.id} value={e.id}>{t(e)} ({count(e.id)})</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <div className="graph" ref={ref} style={{ height }}>
        {width > 0 && (
          <>
            <svg width={width} height={height} aria-hidden="true">
              {[0.35, 0.66, 1].map((r) => <ellipse key={r} className="ring" cx={cx} cy={cy} rx={(cx - (narrow ? 58 : 100)) * r} ry={(cy - 48) * r} />)}
              {links.map(([a, b]) => <line key={a.e.id + b.e.id} className="weak" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />)}
              {nodes.map((n) => <line key={n.e.id} className={edge === n.e.id ? 'strong on' : 'strong'} x1={cx} y1={cy} x2={n.x} y2={n.y} style={{ strokeWidth: 1.5 + (n.n / top) * 5 }} />)}
            </svg>
            <span className="node center" style={{ left: cx, top: cy }}><b>{t(center)}</b></span>
            {nodes.map((n) => (
              <a key={n.e.id} href={`#/map/${n.e.id}`} className={`node ${n.e.kind}`} style={{ left: n.x, top: n.y }} onPointerEnter={() => setEdge(n.e.id)} onFocus={() => setEdge(n.e.id)}>
                <bdi>{t(n.e)}</bdi> <i>{n.n}</i>
              </a>
            ))}
          </>
        )}
      </div>
      <div className="bar">
        <h2>{edge ? `${t(center)} + ${t(entityById.get(edge)!)}` : t(center)}</h2>
        {edge && <button className="btn quiet" onClick={() => setEdge(null)}>{t('كل فيديوهات المركز', 'All videos for the centre')}</button>}
      </div>
      <div className="vgrid">
        {list.map((v) => {
          const at = v.tags[edge ?? center.id]
          return <VideoRow key={v.id} video={v} at={at} note={at < 0 ? t('مذكور في العنوان', 'Named in the title') : t(`مذكور في فصل عند ${clock(at)}`, `Named in the chapter at ${clock(at)}`)} />
        })}
      </div>
    </>
  )
}

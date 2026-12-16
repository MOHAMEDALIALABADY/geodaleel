import { VideoRow } from '../components/bits'
import { paths, type Path } from '../content/paths'
import { useApp } from '../lib/app'
import { levels, pick } from '../lib/data'
import { useLog } from '../lib/progress'

export function Paths() {
  const { t } = useApp()
  return (
    <>
      <h1>{t('مسارات التعلّم', 'Learning paths')}</h1>
      <p className="lead">{t('اختر المسار حسب هدفك. علّم الدرس بعد إنهائه، ويُحفظ تقدمك على هذا الجهاز.', 'Choose a path by goal. Mark lessons as you finish; progress is kept on this device.')}</p>
      <div className="paths">{paths.map((p) => <PathCard key={p.id} p={p} />)}</div>
    </>
  )
}

/** One path on its own, for pages about a single subject. Shares progress with the Paths page. */
export function SinglePath({ id }: { id: string }) {
  return <div className="paths"><PathCard p={paths.find((p) => p.id === id)!} /></div>
}

function PathCard({ p }: { p: Path }) {
  const log = useLog()
  const { t, num } = useApp()
  const list = pick(p.videos)
  const n = list.filter((v) => `v:${v.id}` in log).length
  return (
    <details className="path" id={`path-${p.id}`}>
      <summary>
        <span>
          <small>{t(levels[p.level])} · {num(Math.round(list.reduce((s, v) => s + v.seconds, 0) / 60))} {t('دقيقة', 'min')}</small>
          <b>{t(p.title)}</b>
          <span>{t(p.goal)}</span>
        </span>
        <span className="prog">
          <bdi>{n} / {list.length}</bdi>
          <progress value={n} max={list.length} aria-label={t('التقدم', 'Progress')} />
        </span>
      </summary>
      <ol>
        {list.map((v) => (
          <li key={v.id}><VideoRow video={v} /></li>
        ))}
      </ol>
    </details>
  )
}

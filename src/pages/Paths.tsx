import { useState } from 'react'
import { VideoRow } from '../components/bits'
import { paths, type Path } from '../content/paths'
import { store, useApp } from '../lib/app'
import { levels, pick } from '../lib/data'

function useProgress() {
  const [done, setDone] = useState<string[]>(() => store.get('done', []))
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    setDone(next)
    store.set('done', next)
  }
  return { done, toggle }
}

export function Paths() {
  const { t } = useApp()
  const progress = useProgress()
  return (
    <>
      <h1>{t('مسارات التعلّم', 'Learning paths')}</h1>
      <p className="lead">{t('اختر المسار حسب هدفك. علّم الدرس بعد إنهائه، ويُحفظ تقدمك على هذا الجهاز.', 'Choose a path by goal. Mark lessons as you finish; progress is kept on this device.')}</p>
      <div className="paths">{paths.map((p) => <PathCard key={p.id} p={p} {...progress} />)}</div>
    </>
  )
}

/** One path on its own, for pages about a single subject. Shares progress with the Paths page. */
export function SinglePath({ id }: { id: string }) {
  const progress = useProgress()
  return <div className="paths"><PathCard p={paths.find((p) => p.id === id)!} {...progress} /></div>
}

function PathCard({ p, done, toggle }: { p: Path; done: string[]; toggle: (id: string) => void }) {
  const { t, num } = useApp()
  const list = pick(p.videos)
  const n = list.filter((v) => done.includes(v.id)).length
  return (
    <details className="path">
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
          <li key={v.id}>
            <input type="checkbox" checked={done.includes(v.id)} onChange={() => toggle(v.id)} aria-label={t(`أنهيت: ${v.title}`, `Finished: ${v.title}`)} />
            <VideoRow video={v} />
          </li>
        ))}
      </ol>
    </details>
  )
}

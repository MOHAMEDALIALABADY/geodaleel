import type { Solution } from '../content/solutions'
import { teams } from '../content/solutions'
import { sandboxed, useApp } from '../lib/app'
import { clock, levels } from '../lib/data'
import { setDone, useLog } from '../lib/progress'
import type { Video } from '../lib/types'

const Tick = () => <svg className="tick-mark" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4.5 10.5l3.6 3.7 7.4-8" /></svg>

/** Round toggle beside a row in any list. `k` is a key of the progress log. */
export function Mark({ k, name }: { k: string; name: string }) {
  const { t } = useApp()
  const on = k in useLog()
  return (
    <button type="button" className="mark" aria-pressed={on} title={on ? t('أنهيته. اضغط للتراجع', 'Finished. Press to undo') : t('علّم كمكتمل', 'Mark as finished')} aria-label={t(`أنهيت: ${name}`, `Finished: ${name}`)} onClick={() => setDone(k, !on)}>
      <Tick />
    </button>
  )
}

/** The full-width version, for the page of one item. */
export function MarkBar({ k, todo }: { k: string; todo: string }) {
  const { t, date } = useApp()
  const log = useLog()
  const on = k in log
  return (
    <p className={on ? 'markbar on' : 'markbar'} aria-live="polite">
      {on ? (
        <>
          <span className="badge"><Tick /></span>
          <b>{log[k] ? t(`أنهيته في ${date(log[k])}`, `Finished on ${date(log[k])}`) : t('أنهيته', 'Finished')}</b>
          <a href="#progress">{t('افتح تقدمي', 'Open my progress')}</a>
          <button type="button" className="link" onClick={() => setDone(k, false)}>{t('تراجع', 'Undo')}</button>
        </>
      ) : (
        <button type="button" className="btn" onClick={() => setDone(k, true)}>{todo}</button>
      )}
    </p>
  )
}

/** Shown on cards, which are links and cannot hold a toggle. */
export function Badge({ k }: { k: string }) {
  const { t } = useApp()
  return k in useLog() ? <span className="badge"><Tick /><span className="sr">{t('أنهيته', 'Finished')}</span></span> : null
}

export function VideoRow({ video, at, note }: { video: Video; at?: number; note?: string }) {
  const { open, t } = useApp()
  return (
    <div className="vline">
    <button className="vrow" onClick={() => open(video.id, at)}>
      {sandboxed ? <span className="thumb"><bdi>{clock(video.seconds)}</bdi></span> : <img src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`} alt="" loading="lazy" width="128" height="72" />}
      <span>
        <b dir="auto">{video.title}</b>
        <small>
          <bdi>{video.channel}</bdi> · <bdi>{clock(video.seconds)}</bdi> · {t(levels[video.level])}
          {video.chapters.length > 0 && ` · ${t(`${video.chapters.length} ${video.chapters.length <= 10 ? 'فصول' : 'فصلًا'}`, `${video.chapters.length} chapters`)}`}
        </small>
        {note && <small className="note" dir="auto">{note}</small>}
      </span>
    </button>
    <Mark k={`v:${video.id}`} name={video.title} />
    </div>
  )
}

export function Chain({ tools }: { tools: string[] }) {
  return (
    <ol className="chain" dir="ltr">
      {tools.map((x) => <li key={x}>{x}</li>)}
    </ol>
  )
}

export function SolutionCard({ s, words }: { s: Solution; words?: string[] }) {
  const { t } = useApp()
  return (
    <a className="card" href={`#solutions--${s.id}`}>
      <small>{t(teams[s.team])} · {t(levels[s.level])}<Badge k={`s:${s.id}`} /></small>
      <h3>{t(s.title)}</h3>
      <p>{t(s.summary)}</p>
      <Chain tools={s.tools} />
      {words && <small className="note">{t('تطابق مع', 'Matched on')}: {words.join(t('، ', ', '))}</small>}
    </a>
  )
}

const examples = [
  ['نماذج ورقية', 'paper forms'],
  ['نسخ احتياطي', 'layer backup'],
  ['عيوب الطرق', 'road defects'],
  ['تقرير أسبوعي', 'weekly report'],
]

export function ProblemSearch({ value, onChange, onSubmit }: { value: string; onChange: (v: string) => void; onSubmit?: (v: string) => void }) {
  const { t } = useApp()
  return (
    <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); onSubmit?.(value) }}>
      <div className="search-box">
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={t('صف المشكلة', 'Describe the problem')}
          placeholder={t('مثال: أخطاء البيانات تظهر بعد التسليم', 'Example: data errors show up after delivery')}
        />
        {onSubmit && <button className="btn">{t('اقترح حلًا', 'Suggest a solution')}</button>}
      </div>
      <p className="try">
        {t('جرّب', 'Try')}:
        {examples.map(([ar, en]) => (
          <button type="button" key={en} onClick={() => (onSubmit ?? onChange)(t(ar, en))}>{t(ar, en)}</button>
        ))}
      </p>
    </form>
  )
}

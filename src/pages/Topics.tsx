import { useState } from 'react'
import { VideoRow } from '../components/bits'
import { themeById, themes, type Theme } from '../content/themes'
import { workflowById } from '../content/workflows'
import { store, useApp } from '../lib/app'
import { videos } from '../lib/data'
import { normalize } from '../lib/match'
import type { Video } from '../lib/types'
import { countryById, esriVideos, type EsriVideo } from '../lib/world'
import { Flag, Rows, hay } from './World'

const libHay = new Map(videos.map((v) => [v.id, normalize(`${v.title} ${v.channel} ${v.chapters.map((c) => c[1]).join(' ')}`)]))
const esriOf = (x: Theme) => esriVideos.filter((v) => x.flows.includes(v.flow))
const libOf = (x: Theme) => videos.filter((v) => x.topics.includes(v.topic))
/** Videos we went through first, then those with their own stops, then the rest. */
const rank = (v: EsriVideo) => (v.how === 'read' || v.how === 'seen' ? 0 : v.own ? 1 : 2)
const best = (a: EsriVideo, b: EsriVideo) => rank(a) - rank(b) || b.year - a.year

export function Topics({ id }: { id?: string }) {
  const theme = id && themeById.get(id)
  if (theme) return <ThemePage x={theme} />
  return <TopicsHome />
}

function TopicsHome() {
  const { t, num } = useApp()
  const [q, setQ] = useState(() => store.get('topic-q', ''))
  const words = normalize(q).split(' ').filter(Boolean)
  const has = (text: string) => words.every((w) => text.includes(w))
  const a = words.length ? esriVideos.filter((v) => has(hay.get(v.id)!)).sort(best) : []
  const b = words.length ? videos.filter((v) => has(libHay.get(v.id)!)) : []
  return (
    <>
      <h1>{t('المواضيع', 'Topics')}</h1>
      <p className="lead">{t('كل فيديوهات الموضوع الواحد في صفحة واحدة، من كل الدول ومن مكتبة الموقع. اختر موضوعًا جاهزًا أو اكتب موضوعك.', 'Every video on a subject on one page, from all countries and this site’s library. Pick a ready topic or type your own.')}</p>
      <div className="search"><input type="search" value={q} onChange={(e) => { setQ(e.target.value); store.set('topic-q', e.target.value) }} aria-label={t('اكتب موضوعك', 'Type your topic')} placeholder={t('مثال: Field Maps، لوحة، LiDAR، Utility Network', 'Example: Field Maps, dashboard, LiDAR, Utility Network')} /></div>
      {words.length > 0 && (
        <section className="block">
          <div className="bar"><h2>{t(`كل ما وجدناه عن «${q.trim()}»`, `Everything on “${q.trim()}”`)}</h2><button className="btn quiet" onClick={() => { setQ(''); store.set('topic-q', '') }}>{t('امسح', 'Clear')}</button></div>
          <p className="count" aria-live="polite">{t(`عدد الفيديوهات: ${num(a.length + b.length)}`, `Videos: ${num(a.length + b.length)}`)}</p>
          {a.length + b.length === 0 && <p className="empty">{t('لا توجد نتائج. جرّب اسم الأداة بالإنجليزية أو كلمة أقصر.', 'Nothing found. Try the tool’s name or a shorter word.')}</p>}
          <Countries list={a}>{(list) => <Rows list={list} />}</Countries>
          <Library list={b} />
        </section>
      )}
      <section className="block">
        <h2>{t('مواضيع جاهزة', 'Ready topics')}</h2>
        <div className="cards">
          {themes.map((x) => {
            const e = esriOf(x)
            const cc = [...new Set(e.map((v) => v.cc))]
            return (
              <a key={x.id} className="card" href={`#topics--${x.id}`}>
                <h3>{t(x.title)}</h3>
                <p>{t(x.about)}</p>
                <span className="mini">{cc.slice(0, 6).map((c) => <Flag key={c} cc={c} size={22} />)}<small>{t(`${num(e.length + libOf(x).length)} فيديو`, `${num(e.length + libOf(x).length)} videos`)}{cc.length > 1 && ` · ${t(`${cc.length} دولة ومنطقة`, `${cc.length} places`)}`}</small></span>
              </a>
            )
          })}
        </div>
      </section>
    </>
  )
}

function ThemePage({ x }: { x: Theme }) {
  const { t, num } = useApp()
  const e = esriOf(x).sort(best)
  const lib = libOf(x)
  const went = e.filter((v) => rank(v) === 0).length
  return (
    <>
      <p className="crumb"><a href="#topics">{t('المواضيع', 'Topics')}</a></p>
      <h1>{t(x.title)}</h1>
      <p className="lead">{t(x.about)}</p>
      <nav className="chips parts swipe" aria-label={t('مواضيع أخرى', 'Other topics')}>{themes.map((o) => <a key={o.id} href={`#topics--${o.id}`} aria-current={o.id === x.id ? 'page' : undefined}>{t(o.title)}</a>)}</nav>
      <p className="count">{t(`${num(e.length + lib.length)} فيديو في هذا الموضوع`, `${num(e.length + lib.length)} videos on this topic`)}{went > 0 && ` · ${t(`${num(went)} منها راجعناها بأنفسنا، وهي في أول كل قائمة`, `${num(went)} we went through ourselves, listed first`)}`}</p>
      <Countries list={e}>
        {(list) => (
          <>
            {x.flows.map((id) => {
              const f = workflowById.get(id)!
              const part = list.filter((v) => v.flow === id)
              return part.length > 0 && (
                <section key={id} className="region">
                  <div className="bar"><h2>{t(f.title)}</h2><a href={`#world--task-${id}`}>{t('خطوات المهمة', 'Task steps')}</a></div>
                  <Rows list={part} />
                </section>
              )
            })}
          </>
        )}
      </Countries>
      <Library list={lib} />
    </>
  )
}

/** Country chips that narrow a list. Several can be on at once. */
function Countries({ list, children }: { list: EsriVideo[]; children: (list: EsriVideo[]) => React.ReactNode }) {
  const { t } = useApp()
  const [on, setOn] = useState<string[]>([])
  const cc = [...new Set(list.map((v) => v.cc))].sort((a, b) => list.filter((v) => v.cc === b).length - list.filter((v) => v.cc === a).length)
  const live = on.filter((c) => cc.includes(c))
  return (
    <>
      {cc.length > 1 && (
        <div className="flagchips" role="group" aria-label={t('اختر الدول', 'Choose countries')}>
          <button aria-pressed={!live.length} onClick={() => setOn([])}>{t('كل الدول', 'All countries')}</button>
          {cc.map((c) => <button key={c} aria-pressed={live.includes(c)} onClick={() => setOn(live.includes(c) ? live.filter((z) => z !== c) : [...live, c])}><Flag cc={c} size={20} />{t(countryById.get(c)!)}</button>)}
        </div>
      )}
      {children(live.length ? list.filter((v) => live.includes(v.cc)) : list)}
    </>
  )
}

function Library({ list }: { list: Video[] }) {
  const { t } = useApp()
  if (!list.length) return null
  return (
    <section className="region">
      <div className="bar"><h2>{t('من مكتبة الموقع', 'From this site’s library')}</h2><a href="#videos">{t('كل المكتبة', 'Whole library')}</a></div>
      <div className="vgrid">{list.map((v) => <VideoRow key={v.id} video={v} />)}</div>
    </section>
  )
}

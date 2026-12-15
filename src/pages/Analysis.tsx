import { useEffect, useRef, useState } from 'react'
import { Terrain, ViewSwitch, type View } from '../components/Terrain'
import { useApp } from '../lib/app'
import { entities, index, topics, videos } from '../lib/data'

const top = <T extends { n: number }>(list: T[]) => [...list].sort((a, b) => b.n - a.n)
const byTopic = top(topics.map((x) => ({ ...x, n: videos.filter((v) => v.topic === x.id).length })))
const byTool = top(entities.filter((e) => e.kind === 'tool').map((e) => ({ ...e, n: videos.filter((v) => e.id in v.tags).length })))
const lastYear = Number(index.fetchedAt.slice(0, 4))
const recent = videos.filter((v) => Number(v.published.slice(0, 4)) >= lastYear - 1)
const old = videos.filter((v) => Number(v.published.slice(0, 4)) <= lastYear - 5)
const short = videos.filter((v) => v.seconds <= 600)
const chaptered = videos.filter((v) => v.chapters.length)
const arabic = videos.filter((v) => v.arabic)
const sorted = videos.map((v) => v.seconds).sort((a, b) => a - b)
const median = (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.ceil((sorted.length - 1) / 2)]) / 2

export function Analysis() {
  const { t, num } = useApp()
  const [view, setView] = useState<View>('time')
  const stops = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setView((e.target as HTMLElement).dataset.view as View)),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    stops.current!.querySelectorAll('[data-view]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const pct = (n: number) => `${num((n / videos.length) * 100)}%`
  const levelsN = (l: string) => videos.filter((v) => v.level === l).length

  return (
    <>
      <h1>{t('ماذا يغطي المحتوى، وماذا ينقصه؟', 'What the content covers, and what it lacks')}</h1>
      <p className="lead">{t('الفيديوهات نفسها من ثلاث زوايا. حرّك الصفحة وتتغير الخريطة معك.', 'The same videos from three angles. The map changes as you scroll.')}</p>
      <div className="story">
        <div className="stick">
          <ViewSwitch view={view} set={setView} />
          <Terrain view={view} />
        </div>
        <div ref={stops}>
          <section data-view="time">
            <p className="big">{pct(recent.length)}</p>
            <h2>{t(`نُشر في ${lastYear - 1} أو ${lastYear}`, `published in ${lastYear - 1} or ${lastYear}`)}</h2>
            <p>{t(`و${num(old.length)} فيديو عمره خمس سنوات أو أكثر. مفاهيمه غالبًا ما زالت صحيحة، لكن مواقع الأزرار في الواجهة ربما تغيرت.`, `${num(old.length)} videos are five years old or more. Their concepts mostly hold, but buttons may have moved.`)}</p>
          </section>
          <section data-view="length">
            <p className="big">{num(median / 60)} {t('دقيقة', 'min')}</p>
            <h2>{t('المدة الوسيطة', 'median length')}</h2>
            <p>{t(`${num(short.length)} فيديو لا يتجاوز 10 دقائق ويناسب سؤالًا محددًا. الأطول يناسب التأسيس، وابدأ فيه من الفصول إن وُجدت.`, `${num(short.length)} videos run 10 minutes or less and suit a specific question. Longer ones suit a foundation; start from the chapters where they exist.`)}</p>
          </section>
          <section data-view="level">
            <p className="big">{num(levelsN('beginner'))} / {num(levelsN('intermediate'))} / {num(levelsN('advanced'))}</p>
            <h2>{t('مبتدئ / متوسط / متقدم', 'beginner / intermediate / advanced')}</h2>
            <p>{t('المستوى تقدير منا من العنوان والفصول، وليس تصنيفًا من صاحب القناة.', 'Level is our estimate from the title and chapters, not the channel’s own label.')}</p>
          </section>
        </div>
      </div>

      <div className="split">
        <section>
          <h2>{t('الموضوعات', 'Topics')}</h2>
          <Bars rows={byTopic.map((x) => [t(x), x.n, undefined])} />
        </section>
        <section>
          <h2>{t('الأدوات الأكثر ذكرًا', 'Most mentioned tools')}</h2>
          <Bars rows={byTool.slice(0, 14).map((x) => [t(x), x.n, `#/map/${x.id}`])} />
        </section>
      </div>

      <section className="method">
        <h2>{t('حدود هذا التحليل', 'Limits of this analysis')}</h2>
        <ul>
          <li>{t(`الفهرس اختيار يدوي من ${num(videos.length)} فيديو، وليس حصرًا لمحتوى GIS على يوتيوب.`, `The index is a hand-picked set of ${num(videos.length)} videos, not everything about GIS on YouTube.`)}</li>
          <li>{t(`الوسوم مستخرجة من العناوين والفصول فقط. ${num(chaptered.length)} فيديو له فصول (${pct(chaptered.length)})، والباقي مصنف من عنوانه.`, `Tags come from titles and chapters only. ${num(chaptered.length)} videos have chapters (${pct(chaptered.length)}); the rest are tagged from the title.`)}</li>
          <li>{t(`${num(arabic.length)} فيديو عنوانه عربي (${pct(arabic.length)}). ربما توجد شروحات عربية بعناوين إنجليزية.`, `${num(arabic.length)} videos have Arabic titles (${pct(arabic.length)}). Some Arabic lessons may carry English titles.`)}</li>
          <li>{t('خطوات الحلول كتبناها نحن، وليست ملخصًا لما يقوله الفيديو.', 'The solution steps are our own and are not summaries of the videos.')}</li>
        </ul>
      </section>
    </>
  )
}

function Bars({ rows }: { rows: [string, number, string | undefined][] }) {
  const max = Math.max(...rows.map((r) => r[1]))
  return (
    <ul className="bars">
      {rows.map(([name, n, href]) => (
        <li key={name}>
          <span>{href ? <a href={href}>{name}</a> : name}</span>
          <span className="track"><i style={{ width: `${(n / max) * 100}%` }} /></span>
          <b>{n}</b>
        </li>
      ))}
    </ul>
  )
}

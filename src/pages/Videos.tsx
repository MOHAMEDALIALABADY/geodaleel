import { useMemo, useState } from 'react'
import { VideoRow } from '../components/bits'
import { useApp } from '../lib/app'
import { levels, topics, videos } from '../lib/data'
import { normalize } from '../lib/match'
import { useLog } from '../lib/progress'
import type { Level } from '../lib/types'

const sorts = {
  new: (a: (typeof videos)[0], b: (typeof videos)[0]) => b.published.localeCompare(a.published),
  views: (a: (typeof videos)[0], b: (typeof videos)[0]) => b.views - a.views,
  short: (a: (typeof videos)[0], b: (typeof videos)[0]) => a.seconds - b.seconds,
}
const text = new Map(videos.map((v) => [v.id, normalize(`${v.title} ${v.channel} ${v.chapters.map((c) => c[1]).join(' ')}`)]))

export function Videos() {
  const { t, num } = useApp()
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState('')
  const [level, setLevel] = useState('')
  const [only, setOnly] = useState('')
  const [sort, setSort] = useState<keyof typeof sorts>('new')
  const log = useLog()

  const shown = useMemo(() => {
    const words = normalize(q).split(' ').filter(Boolean)
    return videos
      .filter((v) => (!topic || v.topic === topic) && (!level || v.level === level))
      .filter((v) => (only === 'left' ? !(`v:${v.id}` in log) : only === 'ar' ? v.arabic : only === 'ch' ? v.chapters.length > 0 : true))
      .filter((v) => words.every((w) => text.get(v.id)!.includes(w)))
      .sort(sorts[sort])
  }, [q, topic, level, only, sort, log])

  /** Points a search at the chapter that answers it. */
  const chapterFor = (v: (typeof videos)[0]) => {
    const words = normalize(q).split(' ').filter(Boolean)
    return words.length ? v.chapters.find(([, c]) => words.every((w) => normalize(c).includes(w))) : undefined
  }

  return (
    <>
      <h1>{t('مكتبة الفيديوهات', 'Video library')}</h1>
      <div className="filters">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('ابحث', 'Search')} placeholder={t('ابحث في العناوين والفصول', 'Search titles and chapters')} />
        <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label={t('الموضوع', 'Topic')}>
          <option value="">{t('كل الموضوعات', 'All topics')}</option>
          {topics.map((x) => <option key={x.id} value={x.id}>{t(x)}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label={t('المستوى', 'Level')}>
          <option value="">{t('كل المستويات', 'All levels')}</option>
          {(Object.keys(levels) as Level[]).map((x) => <option key={x} value={x}>{t(levels[x])}</option>)}
        </select>
        <select value={only} onChange={(e) => setOnly(e.target.value)} aria-label={t('النوع', 'Type')}>
          <option value="">{t('الكل', 'Everything')}</option>
          <option value="left">{t('لم أنهها بعد', 'Not finished yet')}</option>
          <option value="ar">{t('عناوين عربية', 'Arabic titles')}</option>
          <option value="ch">{t('بفصول زمنية', 'With chapters')}</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)} aria-label={t('الترتيب', 'Sort')}>
          <option value="new">{t('الأحدث', 'Newest')}</option>
          <option value="views">{t('الأكثر مشاهدة', 'Most viewed')}</option>
          <option value="short">{t('الأقصر', 'Shortest')}</option>
        </select>
      </div>
      <p className="count" aria-live="polite">{t(`عدد النتائج: ${num(shown.length)}`, `Results: ${num(shown.length)}`)}</p>
      {shown.length ? (
        <div className="vgrid">
          {shown.map((v) => {
            const c = chapterFor(v)
            return <VideoRow key={v.id} video={v} at={c?.[0]} note={c?.[1]} />
          })}
        </div>
      ) : (
        <p className="empty">{t('لا توجد فيديوهات بهذه الشروط. خفف أحد الفلاتر.', 'No videos match. Loosen one of the filters.')}</p>
      )}
    </>
  )
}

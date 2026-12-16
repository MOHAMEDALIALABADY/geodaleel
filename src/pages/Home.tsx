import { useState } from 'react'
import { ExpertCards } from './Expert'
import { Resume } from './Progress'
import { ProblemSearch, SolutionCard } from '../components/bits'
import { Terrain, ViewSwitch, type View } from '../components/Terrain'
import { firms } from '../content/firms'
import { paths } from '../content/paths'
import { themes } from '../content/themes'
import { solutions } from '../content/solutions'
import { store, useApp } from '../lib/app'
import { videos } from '../lib/data'
import { countries, esriVideos, flagUrl } from '../lib/world'

const featured = ['data-errors', 'paper-forms', 'multi-editor', 'road-chainage', 'map-book', 'manager-report']

export function Home() {
  const { t, num } = useApp()
  const [q, setQ] = useState('')
  const [view, setView] = useState<View>('time')
  const go = (text: string) => {
    store.set('query', text)
    location.hash = '#solutions'
  }
  const withChapters = videos.filter((v) => v.chapters.length)

  return (
    <>
      <section className="hero">
        <h1>{t('من مشكلة في عملك إلى خطة GIS واضحة', 'From a work problem to a clear GIS plan')}</h1>
        <p className="lead">
          {t(
            'صف مهمة تستهلك وقت فريقك. ستحصل على خطوات التنفيذ والأدوات والشرح المناسب، وتحسب العائد قبل أن تبدأ.',
            'Describe a task that eats your team’s time. Get the steps, the tools and the right tutorial, and work out the return before you start.',
          )}
        </p>
        <ProblemSearch value={q} onChange={setQ} onSubmit={go} />
        <Resume />
      </section>

      <section>
        <div className="bar">
          <h2>{t('تضاريس المحتوى', 'The lay of the land')}</h2>
          <ViewSwitch view={view} set={setView} />
        </div>
        <p className="sub">{t('كل نقطة فيديو تعليمي. القمم حيث يكثر الشرح، والسهول حيث يقل. اختر نقطة لتشغيلها.', 'Each point is a tutorial. Peaks are where teaching is dense, flats are where it is thin. Pick a point to play it.')}</p>
        <Terrain view={view} />
        <dl className="stats">
          <div><dt>{t('حلول جاهزة', 'ready solutions')}</dt><dd>{num(solutions.length)}</dd></div>
          <div><dt>{t('مسارات تعلّم', 'learning paths')}</dt><dd>{num(paths.length)}</dd></div>
          <div><dt>{t('فيديو مفهرس', 'indexed videos')}</dt><dd>{num(videos.length)}</dd></div>
          <div><dt>{t('فصلًا بتوقيت', 'timed chapters')}</dt><dd>{num(withChapters.reduce((s, v) => s + v.chapters.length, 0))}</dd></div>
        </dl>
      </section>

      <section>
        <div className="bar">
          <h2>{t('مشكلات يواجهها كل فريق GIS', 'Problems every GIS team meets')}</h2>
          <a href="#solutions">{t('كل الحلول', 'All solutions')}</a>
        </div>
        <div className="cards">
          {featured.map((id) => <SolutionCard key={id} s={solutions.find((s) => s.id === id)!} />)}
        </div>
      </section>

      <section>
        <div className="bar">
          <h2>{t('Claude والذكاء الاصطناعي في GIS', 'Claude and AI in GIS')}</h2>
          <a href="#ai">{t('الأوامر والمتخصصون', 'Prompts and specialists')}</a>
        </div>
        <p className="sub">{t('أوامر جاهزة على مقاس بياناتك، ومشاريع GitHub لربط Claude بـ ArcGIS Pro وQGIS، وفحص سريع قبل مشاركة أي بيانات.', 'Prompts fitted to your data, GitHub projects that link Claude to ArcGIS Pro and QGIS, and a quick check before sharing any data.')}</p>
      </section>

      <section>
        <div className="bar">
          <h2>{t('كل موضوع في صفحة واحدة', 'Each topic on one page')}</h2>
          <a href="#topics">{t('كل المواضيع', 'All topics')}</a>
        </div>
        <div className="chips parts">{themes.map((x) => <a key={x.id} href={`#topics--${x.id}`}>{t(x.title)}</a>)}</div>
      </section>

      <section>
        <div className="bar">
          <h2>{t('Esri حول العالم', 'Esri around the world')}</h2>
          <a href="#world">{t('كل الدول والمهام', 'All countries and tasks')}</a>
        </div>
        <p className="sub">{t(`${esriVideos.length} فيديو من قنوات Esri وموزعيها، ومع كل فيديو مسار عمل تنفذه وتحفظ تقدمك فيه.`, `${esriVideos.length} videos from Esri and its distributors, each with a workflow you carry out and track.`)}</p>
        <div className="strip">{countries.filter((c) => esriVideos.some((v) => v.cc === c.cc)).map((c) => <a key={c.cc} href={`#world--${c.cc}`} title={t(c)} aria-label={t(c)}><img className="flag" src={flagUrl(c.cc)} alt="" width="34" height="34" /></a>)}</div>
      </section>

      <section>
        <div className="bar">
          <h2>{t('كيف تعمل الشركات الكبرى', 'How the big firms work')}</h2>
          <a href="#firms">{t('المسارات وأين تجدها', 'Workflows and where to find them')}</a>
        </div>
        <div className="chips parts">{firms.map((f) => <a key={f.id} href={`#firms--${f.id}`}>{f.name}</a>)}</div>
      </section>

      <section>
        <h2>{t('ركن الخبير', 'Expert corner')}</h2>
        <p className="sub">{t('أدوات للقرارات التي يصعب التراجع عنها.', 'Tools for decisions that are hard to undo.')}</p>
        <ExpertCards />
      </section>
    </>
  )
}

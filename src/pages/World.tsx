import { useMemo, useState } from 'react'
import { workflows, workflowById } from '../content/workflows'
import { Mark, MarkBar } from '../components/bits'
import { sandboxed, store, useApp } from '../lib/app'
import { clock, levels } from '../lib/data'
import { normalize } from '../lib/match'
import { currentLog, setDone, useLog } from '../lib/progress'
import type { L } from '../lib/types'
import { blank, countries, countryById, esriById, esriVideos, flagUrl, flowOf, isComplete, loadProgress, noChannel, parseTime, regions, stepsOf, successor, type Country, type EsriVideo, type Progress, type Region } from '../lib/world'

const watch = (id: string, at = 0) => `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ''}`
/** Twelve stops, from opening the program to running the system, each a new task from a new country. */
export const tour = ['poqaJRppnZo', 'hxs4Z7xK8Ik', 'k0W1F-KWOY4', 'fjWKPAIXv2c', '4-H9OglQ4Bw', 'uLgOIzWeKv8', 'B4pAP67UUJw', 'zG3yAgj_vMo', 'rni0vTLodZE', 'RsAyBJBEK8M', 'tH-ONUnyxqs', 'YJdizsAPsaw']

export const Flag = ({ cc, size = 40 }: { cc: string; size?: number }) => <img className="flag" src={flagUrl(cc)} alt="" width={size} height={size} />

export function World({ id }: { id?: string }) {
  const video = id && esriById.get(id)
  if (video) return <VideoFlow v={video} />
  const country = id && countryById.get(id)
  if (country) return <CountryPage c={country} />
  if (id?.startsWith('task-') && workflowById.has(id.slice(5))) return <TaskPage id={id.slice(5)} />
  return <WorldHome />
}

type Tab = 'places' | 'tasks' | 'all'

function WorldHome() {
  const { t, num } = useApp()
  const [tab, setTab] = useState<Tab>(() => store.get<Tab>('world-tab', 'places'))
  const pick = (x: Tab) => { setTab(x); store.set('world-tab', x) }
  const withVideos = countries.filter((c) => esriVideos.some((v) => v.cc === c.cc))
  const log = useLog()
  const done = esriVideos.filter((v) => `v:${v.id}` in log).length
  return (
    <>
      <h1>{t('Esri حول العالم', 'Esri around the world')}</h1>
      <p className="lead">{t('فيديوهات مختارة من قنوات Esri وموزعيها في كل دولة، وكل فيديو معه مسار عمل تنفذه خطوة بخطوة وتسجل تقدمك.', 'Selected videos from Esri and its distributors in each country. Each comes with a workflow you carry out step by step, with your progress saved.')}</p>
      <dl className="stats">
        <div><dt>{t('دولة ومنطقة لها فيديوهات', 'places with videos')}</dt><dd>{num(withVideos.length)}</dd></div>
        <div><dt>{t('فيديو مع مسار', 'videos with a workflow')}</dt><dd>{num(esriVideos.length)}</dd></div>
        <div><dt>{t('مهمة مختلفة', 'different tasks')}</dt><dd>{num(workflows.length)}</dd></div>
        <div><dt>{t('فيديوهات أنهيتها', 'videos you finished')}</dt><dd>{num(done)}</dd></div>
      </dl>

      <Tour />

      <section className="block">
        <div className="bar">
          <h2>{t('اختر من أين تبدأ', 'Choose where to start')}</h2>
          <div className="seg" role="group" aria-label={t('طريقة العرض', 'View')}>
            {([['places', 'حسب الدولة', 'By country'], ['tasks', 'حسب المهمة', 'By task'], ['all', 'بحث', 'Search']] as const).map(([k, ar, en]) => (
              <button key={k} aria-pressed={tab === k} onClick={() => pick(k)}>{t(ar, en)}</button>
            ))}
          </div>
        </div>
        {tab === 'places' ? <Places /> : tab === 'tasks' ? <Tasks /> : <Search />}
      </section>

      <section className="block method">
        <h2>{t('كيف بُني هذا القسم', 'How this section was built')}</h2>
        <ul>
          <li>{t('الفيديوهات مختارات تعليمية من كل قناة، وليست كل ما نشرته. استبعدنا المؤتمرات والدعاية واللقاءات قدر الإمكان.', 'These are teaching videos picked from each channel, not everything it posted. Conferences, promotion and interviews were left out where possible.')}</li>
          <li>{t(`راجعنا ${num(esriVideos.filter((v) => v.how === 'read').length)} فيديو بقراءة نصها كاملًا، و${num(esriVideos.filter((v) => v.how === 'seen').length)} فيديوهات بلا نص بمشاهدة لقطات منها. عليها عبارة «راجعناه بأنفسنا»، ونضيف غيرها تباعًا.`, `We went through ${num(esriVideos.filter((v) => v.how === 'read').length)} videos by reading the full transcript, and ${num(esriVideos.filter((v) => v.how === 'seen').length)} without captions by viewing frames. They are marked “we went through it”, with more to come.`)}</li>
          <li>{t(`في ${num(esriVideos.filter((v) => v.how === 'part').length)} فيديو طويل قرأنا 12 مقطعًا أو أكثر موزعة على المدة، لا النص كاملًا. عليها عبارة «قرأنا أجزاء منه».`, `For ${num(esriVideos.filter((v) => v.how === 'part').length)} long videos we read 12 or more passages spread across the length, not the whole transcript. They are marked “we read parts of it”.`)}</li>
          <li>{t(`في ${num(esriVideos.filter((v) => v.how === 'stops').length)} فيديو أخرى أخذنا الخطوات من محطات الفيديو نفسه وبتوقيتها، وعليها عبارة «خطوات الفيديو نفسه».`, `For ${num(esriVideos.filter((v) => v.how === 'stops').length)} more the steps come from the video’s own timed stops, marked “the video’s own steps”.`)}</li>
          <li>{t('في بقية الفيديوهات كتبنا نحن خطوات المهمة بحسب عنوان الفيديو ووصفه. ليست نصًا منقولًا منه، وقد يتبع المتحدث ترتيبًا آخر.', 'For the rest we wrote the steps of the task, judging by the title and description. They are not a transcript, and the speaker may follow another order.')}</li>
          <li>{t(`محطات الفيديو الزمنية تأتي من يوتيوب كما هي، وهي متاحة في ${num(esriVideos.filter((v) => v.chapters.length).length)} فيديو.`, `Timed stops come from YouTube as they are, and exist for ${num(esriVideos.filter((v) => v.chapters.length).length)} videos.`)}</li>
          <li>{t('جُمعت القائمة في 15 ديسمبر 2026. قد تُحذف فيديوهات أو تُنشر أخرى بعد ذلك.', 'The list was gathered on 15 December 2026. Videos may be removed or added since.')}</li>
        </ul>
      </section>
    </>
  )
}

function Tour() {
  const { t } = useApp()
  const log = useLog()
  const list = tour.map((id) => esriById.get(id)!)
  const done = list.filter((v) => `v:${v.id}` in log).length
  return (
    <section className="block">
      <div className="bar">
        <h2>{t('الجولة المقترحة', 'Suggested tour')}</h2>
        <span className="prog"><bdi>{done} / {list.length}</bdi><progress max={list.length} value={done} aria-label={t('تقدم الجولة', 'Tour progress')} /></span>
      </div>
      <p className="sub">{t('اثنتا عشرة مهمة بالترتيب، من فتح أول مشروع إلى إدارة ArcGIS Enterprise، وكل مهمة من بلد مختلف.', 'Twelve tasks in order, from opening your first project to ArcGIS Enterprise, each from a different country.')}</p>
      <ol className="tour">
        {list.map((v) => (
          <li key={v.id}>
            <a href={`#world--${v.id}`} className={`v:${v.id}` in log ? 'done' : undefined}>
              <Flag cc={v.cc} size={30} />
              <span><b>{t(flowOf(v).title)}</b><small>{t(countryById.get(v.cc)!)} · <bdi>{clock(v.seconds)}</bdi>{`v:${v.id}` in log && ` · ${t('مكتمل', 'Done')}`}</small></span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Places() {
  const { t, num } = useApp()
  const log = useLog()
  return (
    <>
      {(Object.keys(regions) as Region[]).map((r) => (
        <div key={r} className="region">
          <h3>{t(regions[r])}</h3>
          <ul className="flags">
            {countries.filter((c) => c.region === r).map((c) => {
              const list = esriVideos.filter((v) => v.cc === c.cc)
              const done = list.filter((v) => `v:${v.id}` in log).length
              return (
                <li key={c.cc}>
                  <a href={`#world--${c.cc}`}>
                    <Flag cc={c.cc} size={44} />
                    <span>
                      <b>{t(c)}</b>
                      <small>{list.length ? t(`${num(list.length)} فيديو`, `${num(list.length)} ${list.length === 1 ? 'video' : 'videos'}`) : t('قناة بلا دروس', 'No lessons yet')}{done > 0 && ` · ${t(`أتممت ${done}`, `${done} done`)}`}</small>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      <div className="region">
        <h3>{t('دول لم نجد لها قناة Esri', 'No Esri channel found')}</h3>
        <p className="sub">{t('بحثنا في يوتيوب ولم نجد قناة رسمية واضحة لهذه الدول. قد تكون موجودة باسم آخر.', 'We searched YouTube and found no clear official channel for these. One may exist under another name.')}</p>
        <ul className="flags small">{noChannel.map((c) => <li key={c.cc}><span><Flag cc={c.cc} size={26} /><small>{t(c)}</small></span></li>)}</ul>
        <p>{t('للعربية ابدأ بفيديوهات السعودية، ولأي دولة أخرى راجع', 'For Arabic start with Saudi Arabia. For any other country see')} <a href="https://www.esri.com/en-us/about/about-esri/locations" target="_blank" rel="noreferrer">{t('صفحة مكاتب Esri وموزعيها', 'Esri’s offices and distributors')}</a>.</p>
      </div>
    </>
  )
}

function Tasks() {
  const { t, num } = useApp()
  return (
    <>
      <p className="sub">{t('المهمة الواحدة يشرحها أكثر من بلد. قارن بين الشروحات واختر ما يناسبك.', 'One task is often taught by several countries. Compare them and pick what suits you.')}</p>
      {(['beginner', 'intermediate', 'advanced'] as const).map((lv) => (
        <div key={lv} className="region">
          <h3>{t(levels[lv])}</h3>
          <div className="cards">
            {workflows.filter((f) => f.level === lv).map((f) => {
              const list = esriVideos.filter((v) => v.flow === f.id)
              const cc = [...new Set(list.map((v) => v.cc))]
              return (
                <a key={f.id} className="card" href={`#world--task-${f.id}`}>
                  <small><bdi>{f.tool}</bdi></small>
                  <h3>{t(f.title)}</h3>
                  <p>{t(f.goal)}</p>
                  <span className="mini">{cc.slice(0, 7).map((x) => <Flag key={x} cc={x} size={22} />)}<small>{t(`${num(list.length)} فيديو`, `${num(list.length)} ${list.length === 1 ? 'video' : 'videos'}`)}</small></span>
                </a>
              )
            })}
          </div>
        </div>
      ))}
    </>
  )
}

export const hay = new Map(esriVideos.map((v) => {
  const f = flowOf(v)
  const c = countryById.get(v.cc)!
  return [v.id, normalize([v.ar, v.title, f.title.ar, f.title.en, f.tool, c.ar, c.en, ...v.chapters.map((x) => x[1])].join(' '))]
}))

function Search() {
  const { t, num } = useApp()
  const [q, setQ] = useState('')
  const [cc, setCc] = useState('')
  const [flow, setFlow] = useState('')
  const [kind, setKind] = useState('')
  const [more, setMore] = useState(40)
  const log = useLog()
  const shown = useMemo(() => {
    const words = normalize(q).split(' ').filter(Boolean)
    return esriVideos
      .filter((v) => (!cc || v.cc === cc) && (!flow || v.flow === flow))
      .filter((v) => (kind === 'left' ? !(`v:${v.id}` in log) : kind === 'went' ? v.how === 'read' || v.how === 'seen' || v.how === 'part' : kind === 'own' ? !!v.own : kind === 'stops' ? v.chapters.length > 0 : kind === 'short' ? v.seconds <= 600 : kind === 'new' ? v.year >= 2025 : true))
      .filter((v) => words.every((w) => hay.get(v.id)!.includes(w)))
  }, [q, cc, flow, kind, log])
  return (
    <>
      <div className="filters four">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('ابحث', 'Search')} placeholder={t('مثال: لوحات، LiDAR، Survey123', 'Example: dashboard, LiDAR, Survey123')} />
        <select value={cc} onChange={(e) => setCc(e.target.value)} aria-label={t('الدولة', 'Country')}>
          <option value="">{t('كل الدول', 'All countries')}</option>
          {countries.filter((c) => esriVideos.some((v) => v.cc === c.cc)).map((c) => <option key={c.cc} value={c.cc}>{t(c)}</option>)}
        </select>
        <select value={flow} onChange={(e) => setFlow(e.target.value)} aria-label={t('المهمة', 'Task')}>
          <option value="">{t('كل المهام', 'All tasks')}</option>
          {workflows.map((f) => <option key={f.id} value={f.id}>{t(f.title)}</option>)}
        </select>
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label={t('النوع', 'Type')}>
          <option value="">{t('الكل', 'Everything')}</option>
          <option value="left">{t('لم أنهها بعد', 'Not finished yet')}</option>
          <option value="went">{t('راجعناها بأنفسنا', 'We went through it')}</option>
          <option value="own">{t('بخطوات الفيديو نفسه', 'With the video’s own steps')}</option>
          <option value="stops">{t('بمحطات زمنية', 'With timed stops')}</option>
          <option value="short">{t('عشر دقائق أو أقل', 'Ten minutes or less')}</option>
          <option value="new">{t('منذ 2025', 'Since 2025')}</option>
        </select>
      </div>
      <p className="count" aria-live="polite">{t(`عدد النتائج: ${num(shown.length)}`, `Results: ${num(shown.length)}`)}</p>
      {shown.length ? <Rows list={shown.slice(0, more)} /> : <p className="empty">{t('لا توجد فيديوهات بهذه الشروط. خفف أحد الفلاتر.', 'No videos match. Loosen one of the filters.')}</p>}
      {shown.length > more && <p><button className="btn quiet" onClick={() => setMore(more + 60)}>{t('اعرض المزيد', 'Show more')}</button></p>}
    </>
  )
}

export function Rows({ list, flag = true }: { list: EsriVideo[]; flag?: boolean }) {
  const { t, lang } = useApp()
  const all = loadProgress()
  const log = useLog()
  return (
    <ul className="wrows">
      {list.map((v) => {
        const f = flowOf(v)
        const n = all[v.id]?.done.length ?? 0
        return (
          <li key={v.id}>
            <a href={`#world--${v.id}`}>
              {flag ? <Flag cc={v.cc} size={34} /> : <bdi className="clock">{clock(v.seconds)}</bdi>}
              <span>
                <b dir={lang === 'ar' ? 'rtl' : 'auto'}>{lang === 'ar' ? v.ar : v.title}</b>
                {lang === 'ar' && <small dir="auto" className="orig">{v.title}</small>}
                <small>
                  {flag && <>{t(countryById.get(v.cc)!)} · <bdi>{clock(v.seconds)}</bdi> · </>}{t(f.title)} · {v.year}
                  {v.how === 'read' || v.how === 'seen' ? ` · ${t('راجعناه بأنفسنا', 'we went through it')}` : v.how === 'part' ? ` · ${t('قرأنا أجزاء منه', 'we read parts of it')}` : v.own ? ` · ${t('خطوات الفيديو نفسه', 'the video’s own steps')}` : v.chapters.length > 0 && ` · ${t('بمحطات زمنية', 'timed stops')}`}
                  {n > 0 && !(`v:${v.id}` in log) && ` · ${t(`أنجزت ${n} من ${stepsOf(v).length}`, `${n} of ${stepsOf(v).length} steps`)}`}
                </small>
              </span>
            </a>
            <Mark k={`v:${v.id}`} name={lang === 'ar' ? v.ar : v.title} />
          </li>
        )
      })}
    </ul>
  )
}

function CountryPage({ c }: { c: Country }) {
  const { t } = useApp()
  const list = esriVideos.filter((v) => v.cc === c.cc)
  return (
    <article>
      <p className="crumb"><a href="#world">{t('Esri حول العالم', 'Esri worldwide')}</a> / {t(regions[c.region])}</p>
      <div className="place-head">
        <Flag cc={c.cc} size={72} />
        <div>
          <h1>{t(c)}</h1>
          <p>{t('لغة القناة', 'Channel language')}: {t(c.lang)} · {c.channels.map((h, i) => <span key={h}>{i > 0 && ' · '}<a href={`https://www.youtube.com/@${h}`} target="_blank" rel="noreferrer" dir="ltr">@{h}</a></span>)}</p>
        </div>
      </div>
      {c.note && <p className="insight">{t(c.note)}</p>}
      {list.length ? (
        <section className="block">
          <h2>{t('الفيديوهات ومساراتها', 'Videos and their workflows')}</h2>
          <Rows list={list} flag={false} />
        </section>
      ) : (
        <p className="empty">{t('لا يوجد في القناة فيديو تعليمي نحوّله إلى مسار حتى الآن. اختر دولة أخرى بلغة تفهمها.', 'The channel has no teaching video to turn into a workflow yet. Pick another country in a language you follow.')}</p>
      )}
      <p className="sub">{t('هذه مختارات. افتح القناة لترى كل ما نشرته.', 'This is a selection. Open the channel to see everything it has posted.')}</p>
    </article>
  )
}

function TaskPage({ id }: { id: string }) {
  const { t } = useApp()
  const f = workflowById.get(id)!
  const list = esriVideos.filter((v) => v.flow === id)
  return (
    <article className="solution">
      <p className="crumb"><a href="#world">{t('Esri حول العالم', 'Esri worldwide')}</a> / {t(levels[f.level])}</p>
      <h1>{t(f.title)}</h1>
      <p className="lead">{t(f.goal)}</p>
      <div className="split">
        <div>
          <h2>{t('خطوات العمل', 'Steps')}</h2>
          <ol className="steps">{f.steps.map((s) => <li key={s.en}><span>{t(s)}</span></li>)}</ol>
          <h3>{t('تمرين', 'Exercise')}</h3><p>{t(f.practice)}</p>
          <h3>{t('كيف تتأكد', 'How to check')}</h3><p>{t(f.check)}</p>
        </div>
        <div>
          <h2>{t('من يشرحها', 'Who teaches it')}</h2>
          <p className="sub">{t('افتح فيديو لتنفذ الخطوات معه وتحفظ تقدمك.', 'Open a video to work through the steps with it and save your progress.')}</p>
          <Rows list={list} />
        </div>
      </div>
    </article>
  )
}

function VideoFlow({ v }: { v: EsriVideo }) {
  const { t, lang } = useApp()
  const f = flowOf(v)
  const c = countryById.get(v.cc)!
  const [p, setP] = useState<Progress>(() => ({ ...blank, ...loadProgress()[v.id] }))
  const [at, setAt] = useState(0)
  const [copied, setCopied] = useState('')
  const save = (next: Progress) => {
    setP(next)
    const all = { ...loadProgress(), [v.id]: next }
    if (!next.done.length && !Object.keys(next.at).length && !next.note) delete all[v.id]
    store.set('world', all)
    // Ticking the last step finishes the video, and unticking any step then reopens it.
    const was = isComplete(v, { [v.id]: p })
    const now = isComplete(v, { [v.id]: next })
    if (was !== now && now !== `v:${v.id}` in currentLog()) setDone(`v:${v.id}`, now)
  }
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(t('نُسخ.', 'Copied.'))
    } catch {
      setCopied(t('تعذر النسخ. حدد النص وانسخه يدويًا.', 'Copy failed. Select the text and copy it by hand.'))
    }
  }
  const old = successor(v)
  const steps = stepsOf(v)
  const same = esriVideos.filter((x) => x.flow === v.flow && x.id !== v.id).sort((a, b) => Number(a.cc === v.cc) - Number(b.cc === v.cc)).slice(0, 5)
  const prompt = t(
    `هذا نص فيديو بعنوان «${v.title}» من قناة Esri في ${c.ar}. لغة النص: ${c.lang.ar}.\nحوّله إلى مسار عمل بالعربية:\n1. الهدف في جملة.\n2. ما يلزم قبل البدء.\n3. الخطوات بترتيب الفيديو، وأمام كل خطوة الدقيقة واسم الأداة أو الزر بالإنجليزية كما نطقه المتحدث.\n4. الأخطاء التي حذّر منها.\n5. تمرين صغير على بيانات طرق.\nالتزم بما ورد في النص فقط، واكتب «غير واضح في النص» عند الشك.\n\n[الصق نص الفيديو هنا]`,
    `This is the transcript of “${v.title}” from the Esri channel for ${c.en}. Transcript language: ${c.lang.en}.\nTurn it into a workflow in English:\n1. The goal in one sentence.\n2. What is needed before starting.\n3. The steps in the video’s order, each with its minute and the tool or button name as spoken.\n4. Mistakes the speaker warns about.\n5. A small exercise with road data.\nUse only what is in the text, and write “unclear in the transcript” when unsure.\n\n[Paste the transcript here]`,
  )
  const go = (s: number) => { setAt(s); document.getElementById('world-video')?.scrollIntoView({ block: 'center' }) }
  const Stop = ({ s, children }: { s: number; children: React.ReactNode }) =>
    sandboxed ? <a href={watch(v.id, s)} target="_blank" rel="noreferrer">{children}</a> : <button type="button" onClick={() => go(s)}>{children}</button>
  const mustDo: [L, L][] = [[{ ar: 'تمرين تطبيقي', en: 'Try it yourself' }, f.practice], [{ ar: 'كيف تتأكد أنك نجحت', en: 'How to know it worked' }, f.check]]

  return (
    <article className="solution">
      <p className="crumb"><a href="#world">{t('Esri حول العالم', 'Esri worldwide')}</a> / <a href={`#world--${c.cc}`}>{t(c)}</a></p>
      <div className="place-head">
        <Flag cc={v.cc} size={56} />
        <div>
          <h1 dir={lang === 'ar' ? 'rtl' : 'auto'}>{lang === 'ar' ? v.ar : v.title}</h1>
          {lang === 'ar' && <p dir="auto" className="orig">{v.title}</p>}
        </div>
      </div>
      <p className="meta"><bdi>{clock(v.seconds)}</bdi> · {v.year} · {t(c.lang)} · {t(levels[f.level])} · <a href={`#world--task-${f.id}`}>{t(f.title)}</a> · <a href={watch(v.id)} target="_blank" rel="noreferrer">{t('افتح الفيديو', 'Open the video')}</a></p>
      {!old && v.year <= 2018 && <p className="warn">{t(`هذا الفيديو من عام ${v.year}، فقد تختلف الشاشات اليوم. الفكرة ما تزال صالحة.`, `This video is from ${v.year}, so screens may differ today. The idea still holds.`)}</p>}
      {old && <p className="warn">{t(`الأداة في هذا الفيديو قديمة أو استُبدلت. تعلّم الفكرة ونفّذها في ${old}.`, `The tool in this video is old or has been replaced. Learn the idea and do it in ${old}.`)}</p>}

      <div className="split">
        <div>
          <div className="bar">
            <h2>{t('نفّذ المسار', 'Work through it')}</h2>
            <span className="prog" aria-live="polite"><bdi>{p.done.length} / {steps.length}</bdi><progress max={steps.length} value={p.done.length} aria-label={t('تقدمك', 'Your progress')} /></span>
          </div>
          <p className="insight">{t(f.goal)}</p>
          <p><b>{t('قبل أن تبدأ', 'Before you start')}:</b> {t(f.need)}</p>
          <ol className="todo">
            {steps.map((s, i) => (
              <li key={s.en}>
                <label><input type="checkbox" checked={p.done.includes(i)} onChange={(e) => save({ ...p, done: e.target.checked ? [...p.done, i] : p.done.filter((x) => x !== i) })} /><span>{t(s)}</span></label>
                {s.at !== undefined ? <span className="step-time"><Stop s={s.at}><bdi className="clock">{clock(s.at)}</bdi></Stop></span> : <StepTime value={p.at[i]} max={v.seconds} label={t(`دقيقة الخطوة ${i + 1}`, `Minute for step ${i + 1}`)} onSet={(n) => { const next = { ...p.at }; if (n === undefined) delete next[i]; else next[i] = n; save({ ...p, at: next }) }}>
                  {p.at[i] !== undefined && <Stop s={p.at[i]}>{t('شاهد', 'Watch')}</Stop>}
                </StepTime>}
              </li>
            ))}
          </ol>
          <MarkBar k={`v:${v.id}`} todo={t('أنهيت هذا الفيديو', 'I finished this video')} />
          {v.tip && <p className="warn"><b>{t('انتبه', 'Note')}:</b> {t(v.tip)}</p>}
          {v.own ? <p className="sub">{v.how === 'read' ? t('كتبنا هذه الخطوات بعد قراءة نص الفيديو كاملًا، بترتيب المتحدث. النص الآلي قد يخطئ في بعض الكلمات.', 'We wrote these after reading the video’s full transcript, in the speaker’s order. Automatic captions can get words wrong.') : v.how === 'seen' ? t('ليس للفيديو نص، فكتبنا هذه الخطوات من 12 لقطة موزعة على مدته، دون سماع الشرح. قد تفوتنا تفاصيل بين اللقطات.', 'The video has no captions, so we wrote these from 12 frames across it, without the audio. Details between frames may be missing.') : v.how === 'part' ? t('الفيديو طويل، فكتبنا هذه الخطوات من 12 مقطعًا من نصه موزعة على مدته، لا من النص كاملًا. قد تفوتنا تفاصيل بينها.', 'The video is long, so we wrote these from 12 passages of its transcript spread across it, not the whole text. Details in between may be missing.') : t('هذه خطوات الفيديو بترتيبه، أخذناها من عناوين محطاته الزمنية.', 'These are the video’s own steps in order, taken from its timed stops.')} {t('اضغط الوقت لتشاهد الخطوة. وللصورة الكاملة راجع', 'Press a time to watch that step. For the wider picture see')} <a href={`#world--task-${f.id}`}>{t('خطوات المهمة العامة', 'the general steps')}</a>.</p> : <p className="sub">{t('كتبنا هذه الخطوات للمهمة التي يشرحها الفيديو، وليست نصًا منه. اكتب بجوار كل خطوة دقيقتها في الفيديو، مثل 3:20، لتعود إليها.', 'We wrote these steps for the task the video covers; they are not a transcript. Type each step’s minute, such as 3:20, so you can return to it.')}</p>}
          {mustDo.map(([h, x]) => <div key={h.en}><h3>{t(h)}</h3><p>{t(x)}</p></div>)}
          <label className="field wide"><span>{t('ملاحظاتك', 'Your notes')}</span><textarea className="prose" rows={4} value={p.note} onChange={(e) => save({ ...p, note: e.target.value })} placeholder={t('ما فعله المتحدث بطريقة مختلفة، وما ستطبقه في مشروعك', 'What the speaker did differently, and what you will use')} /></label>
        </div>
        <div>
          <div id="world-video">
            {sandboxed ? <a className="btn" href={watch(v.id)} target="_blank" rel="noreferrer">{t('شاهد الفيديو على يوتيوب', 'Watch on YouTube')}</a> : (
              <>
                <iframe key={at} className="embed" src={`https://www.youtube-nocookie.com/embed/${v.id}?start=${at}&rel=0`} title={v.title} allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                <p><a href={watch(v.id, at)} target="_blank" rel="noreferrer">{t('افتح في يوتيوب', 'Open on YouTube')}</a></p>
              </>
            )}
          </div>
          <p className="sub tight">{t('لا تفهم لغة الفيديو؟ من إعدادات يوتيوب اختر الترجمة والشرح، ثم ترجمة آلية، ثم العربية. قد لا تتوفر لكل فيديو.', 'Don’t follow the language? In YouTube settings choose subtitles, then auto-translate. Not every video has it.')}</p>
          {v.chapters.length > 0 && (
            <>
              <h2>{t('محطات الفيديو', 'Stops in the video')}</h2>
              <ol className="chapters">{v.chapters.map(([s, x]) => <li key={s}><Stop s={s}><bdi className="clock">{clock(s)}</bdi><span dir="auto">{x}</span></Stop></li>)}</ol>
            </>
          )}
          <details className="more">
            <summary>{t('استخرج خطوات المتحدث نفسها مع Claude', 'Pull out the speaker’s own steps with Claude')}</summary>
            <p>{t('افتح وصف الفيديو في يوتيوب واختر عرض النص، انسخه، ثم الصقه مع هذا الأمر.', 'Open the video description on YouTube, choose Show transcript, copy it, then paste it with this prompt.')}</p>
            <pre className="prompt" dir="auto">{prompt}</pre>
            <p><button className="btn" onClick={() => copy(prompt)}>{t('انسخ الأمر', 'Copy prompt')}</button> <span aria-live="polite">{copied}</span></p>
          </details>
          {same.length > 0 && <><h2>{t('المهمة نفسها من دول أخرى', 'The same task elsewhere')}</h2><Rows list={same} /></>}
        </div>
      </div>
    </article>
  )
}

function StepTime({ value, max, label, onSet, children }: { value?: number; max: number; label: string; onSet: (n?: number) => void; children: React.ReactNode }) {
  const { t } = useApp()
  const [text, setText] = useState(value === undefined ? '' : clock(value))
  const [bad, setBad] = useState(false)
  return (
    <span className="step-time">
      <input dir="ltr" inputMode="numeric" placeholder="0:00" aria-label={label} aria-invalid={bad} value={text}
        onChange={(e) => { setText(e.target.value); setBad(false) }}
        onBlur={() => {
          if (!text.trim()) return onSet(undefined)
          const n = parseTime(text)
          if (n === undefined || n >= max) return setBad(true)
          setText(clock(n))
          onSet(n)
        }} />
      {children}
      {bad && <small role="alert">{t(`اكتب وقتًا قبل ${clock(max)}`, `Enter a time before ${clock(max)}`)}</small>}
    </span>
  )
}

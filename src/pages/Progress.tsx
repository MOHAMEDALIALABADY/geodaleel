import { useReducer, useState } from 'react'
import { Mark } from '../components/bits'
import { firms } from '../content/firms'
import { paths } from '../content/paths'
import { solutions } from '../content/solutions'
import { themes } from '../content/themes'
import { workflowById } from '../content/workflows'
import { sandboxed, store, useApp, useWidth } from '../lib/app'
import { byId, clock, pick } from '../lib/data'
import { allFlows, coveredFlows, currentLog, merge, readBackup, saveLog, secondsDone, streak, useLog, weekly, type Backup, type Kind, type Log } from '../lib/progress'
import type { L } from '../lib/types'
import { esriById, loadProgress, stepsOf } from '../lib/world'
import { tour } from './World'

export const publicUrl = 'https://mohamedalialabady.github.io/geodaleel/'
export const loadGoal = () => store.get('goal', 3)
const goals = [1, 3, 5, 10]
const kinds: Record<Kind, L> = { v: { ar: 'فيديو', en: 'Video' }, s: { ar: 'حل مطبّق', en: 'Solution applied' }, f: { ar: 'شركة', en: 'Firm' } }

interface Item { name: L; href?: string; open?: string; seconds?: number }

/** What a log key points at. Undefined when the video has since left the site. */
function itemOf(key: string): Item | undefined {
  const id = key.slice(2)
  if (key.startsWith('s:')) {
    const s = solutions.find((x) => x.id === id)
    return s && { name: s.title, href: `#solutions--${id}` }
  }
  if (key.startsWith('f:')) {
    const f = firms.find((x) => x.id === id)
    return f && { name: { ar: f.name, en: f.name }, href: `#firms--${id}` }
  }
  const e = esriById.get(id)
  if (e) return { name: { ar: e.ar, en: e.title }, href: `#world--${id}`, seconds: e.seconds }
  const v = byId.get(id)
  return v && { name: { ar: v.title, en: v.title }, open: id, seconds: v.seconds }
}

interface Next { key: string; item: Item; why: L; n?: number; of?: number }

/** Half-done work first, then the next lesson of each started path, then the tour. */
export function nextUp(log: Log, limit: number): Next[] {
  const out = new Map<string, Next>()
  const add = (id: string, why: L, n?: number, of?: number) => {
    const key = `v:${id}`
    const item = itemOf(key)
    if (item && !(key in log) && !out.has(key)) out.set(key, { key, item, why, n, of })
  }
  for (const [id, p] of Object.entries(loadProgress()).reverse()) {
    const v = esriById.get(id)
    if (v && p.done.length) add(id, { ar: 'بدأته ولم تكمله', en: 'Started, not finished' }, p.done.length, stepsOf(v).length)
  }
  for (const p of paths) {
    const list = pick(p.videos)
    const n = list.filter((v) => `v:${v.id}` in log).length
    const next = list.find((v) => !(`v:${v.id}` in log))
    if (n && next) add(next.id, { ar: `التالي في مسار «${p.title.ar}»`, en: `Next in “${p.title.en}”` }, n, list.length)
  }
  const covered = coveredFlows(log)
  for (const id of tour) if (!covered.has(esriById.get(id)!.flow)) add(id, { ar: 'من الجولة المقترحة: مهمة جديدة عليك', en: 'From the suggested tour: a new task for you' })
  return [...out.values()].slice(0, limit)
}

function ItemLink({ item }: { item: Item }) {
  const { t, open } = useApp()
  return item.open ? <button type="button" className="link" dir="auto" onClick={() => open(item.open!)}>{t(item.name)}</button> : <a href={item.href} dir="auto">{t(item.name)}</a>
}

const items = (n: number) => (n === 1 ? 'عنصر واحد' : n === 2 ? 'عنصران' : n <= 10 ? `${n} عناصر` : `${n} عنصرًا`)

export function Progress() {
  const { t, num, date } = useApp()
  // Videos that have left the site stay in the saved log but are not counted here.
  const log = Object.fromEntries(Object.entries(useLog()).filter(([key]) => itemOf(key)))
  const [goal, setGoal] = useState(loadGoal)
  const [, refresh] = useReducer((n: number) => n + 1, 0)
  const now = Date.now()
  const weeks = weekly(log, now, 12)
  const week = weeks[11].count
  const total = Object.keys(log).length
  const covered = coveredFlows(log)
  const run = streak(log, now)
  const hours = secondsDone(log) / 3600
  const next = nextUp(log, 5)

  return (
    <>
      <h1>{t('تقدمي', 'My progress')}</h1>
      <p className="lead">
        {total === 0 ? t('علّم كل ما تنهيه بعلامة ✓ في أي صفحة، وستراه هنا بتاريخه.', 'Tick ✓ whatever you finish on any page, and it shows up here with its date.')
          : week >= goal ? t('حققت هدف هذا الأسبوع. كل ما تنهيه الآن زيادة.', 'You have met this week’s goal. Anything more is a bonus.')
          : week > 0 ? t(`بقي لك ${items(goal - week)} لتحقق هدف هذا الأسبوع.`, `${goal - week} more to reach this week’s goal.`)
          : t('لم تنهِ شيئًا هذا الأسبوع بعد. ابدأ بأول عنصر في قائمة «التالي لك».', 'Nothing finished this week yet. Start with the first item under “Next for you”.')}
      </p>

      <section className="climb">
        <div className="climb-week">
          <Ring n={week} of={goal} size={124} />
          <div>
            <h2>{t('هذا الأسبوع', 'This week')}</h2>
            <p><bdi>{num(week)}</bdi> {t('من', 'of')} <bdi>{num(goal)}</bdi></p>
            <label className="goal">
              <span>{t('هدفي في الأسبوع', 'My weekly goal')}</span>
              <select value={goal} onChange={(e) => { const g = Number(e.target.value); setGoal(g); store.set('goal', g); dispatchEvent(new Event('goal')) }}>
                {goals.map((g) => <option key={g} value={g}>{num(g)}</option>)}
              </select>
            </label>
          </div>
        </div>
        <Profile weeks={weeks} />
      </section>

      <dl className="stats">
        <div><dt>{t('أنهيته حتى الآن', 'finished so far')}</dt><dd>{num(total)}</dd></div>
        <div><dt>{t('ساعة من الفيديوهات', 'hours of video')}</dt><dd>{num(hours, 1)}</dd></div>
        <div><dt>{t(`مهمة تعلمتها من ${allFlows.length}`, `of ${allFlows.length} tasks covered`)}</dt><dd>{num(covered.size)}</dd></div>
        <div><dt>{t('أسابيع متتالية', 'weeks in a row')}</dt><dd>{num(run)}</dd></div>
      </dl>

      <section className="block">
        <h2>{t('التالي لك', 'Next for you')}</h2>
        <ul className="nexts">
          {next.map((x) => (
            <li key={x.key}>
              <div><ItemLink item={x.item} /><small>{t(x.why)}{x.item.seconds && <> · <bdi>{clock(x.item.seconds)}</bdi></>}</small></div>
              {x.of && <span className="prog"><bdi>{x.n} / {x.of}</bdi><progress value={x.n} max={x.of} aria-label={t('التقدم', 'Progress')} /></span>}
              <Mark k={x.key} name={t(x.item.name)} />
            </li>
          ))}
        </ul>
        {next.length === 0 && <p className="empty">{t('أنهيت الجولة وكل ما بدأته. اختر موضوعًا جديدًا من القائمة التالية.', 'You have finished the tour and everything you started. Pick a new subject below.')}</p>}
      </section>

      <section className="block">
        <h2>{t('مهاراتك حسب الموضوع', 'Your skills by subject')}</h2>
        <p className="sub">{t('كل خانة مهمة. تمتلئ عندما تنهي فيديو واحدًا يشرحها. اختر خانة فارغة لتتعلم مهمتها.', 'Each cell is a task. It fills once you finish one video that teaches it. Pick an empty one to learn it.')}</p>
        <ul className="skills">
          {themes.filter((x) => x.flows.length).map((x) => (
            <li key={x.id}>
              <a href={`#topics--${x.id}`}>{t(x.title)}</a>
              <span className="cells">
                {x.flows.map((id) => {
                  const on = covered.has(id)
                  const name = t(workflowById.get(id)!.title)
                  return <a key={id} href={`#world--task-${id}`} className={on ? 'on' : undefined} title={name} aria-label={on ? t(`${name}، تعلمتها`, `${name}, covered`) : t(`${name}، لم تتعلمها بعد`, `${name}, not yet`)} />
                })}
              </span>
              <bdi>{x.flows.filter((id) => covered.has(id)).length} / {x.flows.length}</bdi>
            </li>
          ))}
        </ul>
      </section>

      <section className="block">
        <div className="bar"><h2>{t('مسارات التعلّم', 'Learning paths')}</h2><a href="#paths">{t('افتح المسارات', 'Open the paths')}</a></div>
        <ul className="skills">
          {paths.map((p) => ({ p, list: pick(p.videos) })).map(({ p, list }) => ({ p, of: list.length, n: list.filter((v) => `v:${v.id}` in log).length })).sort((a, b) => b.n / b.of - a.n / a.of).map(({ p, n, of }) => (
            <li key={p.id}><a href="#paths">{t(p.title)}</a><progress value={n} max={of} aria-label={t(p.title)} /><bdi>{n} / {of}</bdi></li>
          ))}
        </ul>
      </section>

      <History log={log} />
      <Keep log={log} onName={refresh} />
      <Report log={log} hours={hours} covered={covered} today={date(now)} />
    </>
  )
}

export function Ring({ n, of, size }: { n: number; of: number; size: number }) {
  const r = 42
  const part = Math.min(1, n / of)
  return (
    <svg className="ringp" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <circle cx="50" cy="50" r={r} />
      {part > 0 && <circle cx="50" cy="50" r={r} className="arc" pathLength={1} strokeDasharray={`${part} 1`} transform="rotate(-90 50 50)" />}
      {part === 1 && <path d="M33 52l12 12 23-26" />}
    </svg>
  )
}

/** The running total drawn like a survey profile: distance is weeks, elevation is what was finished. */
function Profile({ weeks }: { weeks: ReturnType<typeof weekly> }) {
  const { t, num, date } = useApp()
  const [ref, width] = useWidth<HTMLElement>()
  const [at, setAt] = useState<number | null>(null)
  const h = 210
  const left = 34
  const low = weeks[0].total - weeks[0].count
  const high = Math.max(low + 4, weeks[11].total)
  const x = (i: number) => left + 10 + (i * (width - left - 26)) / 11
  const y = (v: number) => 16 + (1 - (v - low) / (high - low)) * (h - 52)
  const line = weeks.map((w, i) => `${x(i)},${y(w.total)}`).join(' L')
  const marks = [...new Set([low, Math.round((low + high) / 2), high])]
  const every = width < 480 ? 4 : 2
  const active = at === null ? null : weeks[at]
  const empty = weeks[11].total === 0
  return (
    <figure className="profile" ref={ref}>
      <h2>{t('مقطع صعودك', 'Your climb')}</h2>
      <p className="sub">{t('مجموع ما أنهيته في آخر 12 أسبوعًا.', 'Running total over the last 12 weeks.')}</p>
      {width > 0 && (
        <div className="profile-in" dir="ltr">
          <svg width={width} height={h} role="img" aria-label={t(`المجموع من ${low} إلى ${weeks[11].total} خلال 12 أسبوعًا`, `Total from ${low} to ${weeks[11].total} over 12 weeks`)} onPointerLeave={() => setAt(null)}>
            {marks.map((m) => <g key={m}><line className="grid" x1={left} x2={width} y1={y(m)} y2={y(m)} /><text className="tick-label" x={left - 8} y={y(m)} textAnchor="end" dominantBaseline="central">{num(m)}</text></g>)}
            <path className="ground" d={`M${x(0)},${h - 36} L${line} L${x(11)},${h - 36} Z`} />
            <path className="crest" d={`M${line}`} />
            {weeks.map((w, i) => (
              <g key={w.start}>
                {w.count > 0 && <circle className={at === i ? 'peg on' : 'peg'} cx={x(i)} cy={y(w.total)} r={5} />}
                {(11 - i) % every === 0 && <text className="tick-label" x={x(i)} y={h - 12} textAnchor={i === 11 ? 'end' : 'middle'}>{date(w.start, true)}</text>}
                <rect x={x(i) - (width - left) / 24} y={0} width={(width - left) / 12} height={h} fill="transparent" onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)} />
              </g>
            ))}
          </svg>
          {active && at !== null && (
            <div className="tip" dir="auto" style={{ left: Math.min(Math.max(x(at), 90), width - 90), top: Math.max(y(active.total), 74) }}>
              <b>{t(`أسبوع ${date(active.start, true)}`, `Week of ${date(active.start, true)}`)}</b>
              <small>{t(`أنهيت ${num(active.count)} · المجموع ${num(active.total)}`, `${num(active.count)} finished · ${num(active.total)} in total`)}</small>
            </div>
          )}
        </div>
      )}
      {empty && <figcaption>{t('أول علامة تضعها ترفع الخط.', 'Your first tick lifts the line.')}</figcaption>}
    </figure>
  )
}

function History({ log }: { log: Log }) {
  const { t, num, date } = useApp()
  const [kind, setKind] = useState<Kind | ''>('')
  const [more, setMore] = useState(15)
  const all = Object.entries(log).flatMap(([key, time]) => { const item = itemOf(key); return item ? [{ key, time, item }] : [] }).sort((a, b) => b.time - a.time)
  const list = all.filter((x) => !kind || x.key.startsWith(`${kind}:`))
  return (
    <section className="block">
      <div className="bar">
        <h2>{t('ما أنهيته', 'What you finished')}</h2>
        <div className="seg" role="group" aria-label={t('النوع', 'Type')}>
          {([['', 'الكل', 'All'], ['v', 'فيديوهات', 'Videos'], ['s', 'حلول', 'Solutions'], ['f', 'شركات', 'Firms']] as const).map(([k, ar, en]) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{t(ar, en)}</button>)}
        </div>
      </div>
      {list.length === 0 ? (
        <p className="empty">{kind === 's' ? t('لم تعلّم أي حل بعد. افتح حلًا واضغط «طبّقت هذا الحل».', 'No solutions yet. Open one and press “I applied this solution”.')
          : kind === 'f' ? t('لم تعلّم أي شركة بعد. افتح شركة واضغط «درست مسارات هذه الشركة».', 'No firms yet. Open one and press “I studied this firm’s workflows”.')
          : t('لا شيء بعد. اضغط الدائرة بجانب أي فيديو عندما تنهيه.', 'Nothing yet. Press the circle beside any video once you finish it.')}</p>
      ) : (
        <ul className="nexts">
          {list.slice(0, more).map((x) => (
            <li key={x.key}>
              <div><ItemLink item={x.item} /><small>{x.time ? date(x.time) : t('قبل تسجيل التواريخ', 'Before dates were kept')} · {t(kinds[x.key[0] as Kind])}{x.item.seconds && <> · <bdi>{clock(x.item.seconds)}</bdi></>}</small></div>
              <Mark k={x.key} name={t(x.item.name)} />
            </li>
          ))}
        </ul>
      )}
      {list.length > more && <p><button className="btn quiet" onClick={() => setMore(more + 30)}>{t(`اعرض المزيد (${num(list.length - more)})`, `Show more (${num(list.length - more)})`)}</button></p>}
    </section>
  )
}

function Keep({ log, onName }: { log: Log; onName: () => void }) {
  const { t } = useApp()
  const [name, setName] = useState(() => store.get('name', ''))
  const [said, setSaid] = useState('')
  if (sandboxed) return (
    <section className="block">
      <h2>{t('احفظ تقدمك', 'Keep your progress')}</h2>
      <p className="insight">{t('هذه نسخة المعاينة، وتقدمها منفصل عن الموقع العام. استخدم الموقع العام للتعلّم، ففيه الطباعة والنسخة الاحتياطية.', 'This is the preview copy, and its progress is separate from the public site. Learn on the public site, which has printing and backup.')} <a href={publicUrl} target="_blank" rel="noreferrer">{t('افتح الموقع العام', 'Open the public site')}</a></p>
    </section>
  )
  const download = () => {
    const backup: Backup = { app: 'geodaleel', log, world: loadProgress() }
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `geodaleel-${new Date().toLocaleDateString('en-CA')}.json` })
    a.click()
    URL.revokeObjectURL(url)
    setSaid(t('نزل الملف. احفظه في مكان آمن أو انقله إلى جهازك الآخر.', 'File saved. Keep it somewhere safe or move it to your other device.'))
  }
  const restore = async (file?: File) => {
    if (!file) return
    const b = readBackup(await file.text())
    if (!b) return setSaid(t('هذا ليس ملف تقدم من جيو دليل. لم يتغير شيء.', 'This is not a GeoDaleel progress file. Nothing changed.'))
    const before = Object.keys(currentLog()).length
    const next = merge({ log: currentLog(), world: loadProgress() }, b)
    store.set('world', next.world)
    saveLog(next.log)
    const added = Object.keys(next.log).length - before
    setSaid(t(`دُمج الملف مع تقدمك. العناصر المضافة: ${added}.`, `Merged with your progress. Items added: ${added}.`))
  }
  return (
    <section className="block">
      <h2>{t('احفظ تقدمك', 'Keep your progress')}</h2>
      <p className="sub">{t('تقدمك محفوظ في هذا المتصفح فقط، ولا يراه أحد غيرك. إذا مسحت بيانات المتصفح أو غيّرت الجهاز فلن تجده، فنزّل نسخة من وقت لآخر.', 'Your progress lives in this browser only, and nobody else sees it. Clearing the browser or changing device loses it, so save a copy now and then.')}</p>
      <div className="keep">
        <div>
          <h3>{t('نسخة احتياطية', 'Backup')}</h3>
          <p>{t('الاستعادة تدمج الملف مع تقدمك الحالي ولا تحذف منه شيئًا.', 'Restoring merges the file with what is here and removes nothing.')}</p>
          <p className="acts">
            <button className="btn" onClick={download}>{t('نزّل نسخة', 'Save a copy')}</button>
            <label className="btn quiet">{t('استعد من ملف', 'Restore from a file')}<input className="sr" type="file" accept="application/json,.json" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = '' }} /></label>
          </p>
          <p aria-live="polite" className="said">{said}</p>
        </div>
        <div>
          <h3>{t('تقرير التعلّم', 'Learning report')}</h3>
          <p>{t('صفحة مرتبة بما أنهيته وتواريخه، للطباعة أو الحفظ PDF. هو سجل تكتبه بنفسك وليس شهادة.', 'A tidy page of what you finished and when, to print or save as PDF. It is your own record, not a certificate.')}</p>
          <p className="acts">
            <input value={name} onChange={(e) => { setName(e.target.value); store.set('name', e.target.value); onName() }} aria-label={t('الاسم في التقرير', 'Name on the report')} placeholder={t('اسمك في التقرير (اختياري)', 'Your name (optional)')} />
            <button className="btn" onClick={() => print()} disabled={!Object.keys(log).length}>{t('اطبع التقرير', 'Print the report')}</button>
          </p>
        </div>
      </div>
    </section>
  )
}

/** Print only. The screen rules hide .plan and the print rules hide everything else. */
function Report({ log, hours, covered, today }: { log: Log; hours: number; covered: Set<string>; today: string }) {
  const { t, num, date } = useApp()
  if (sandboxed) return null
  const rows = Object.entries(log).flatMap(([key, time]) => { const item = itemOf(key); return item ? [{ key, time, item }] : [] }).sort((a, b) => b.time - a.time)
  const name = store.get('name', '')
  return (
    <section className="plan" aria-hidden="true">
      <h1>{t('سجل التعلّم في GIS', 'GIS learning record')}</h1>
      <p className="by">{name && <>{name} · </>}{today} · {t('جيو دليل', 'GeoDaleel')}</p>
      <p>{t(`العناصر المكتملة: ${num(rows.length)}. مدة الفيديوهات: ${num(hours, 1)} ساعة. المهام التي تعلمتها: ${covered.size} من ${allFlows.length}.`, `Items finished: ${num(rows.length)}. Video time: ${num(hours, 1)} hours. Tasks covered: ${covered.size} of ${allFlows.length}.`)}</p>
      {covered.size > 0 && <><h2>{t('المهارات', 'Skills')}</h2><ul>{themes.filter((x) => x.flows.some((id) => covered.has(id))).map((x) => <li key={x.id}><b>{t(x.title)}:</b> {x.flows.filter((id) => covered.has(id)).map((id) => t(workflowById.get(id)!.title)).join(t('، ', ', '))}</li>)}</ul></>}
      <h2>{t('التفاصيل', 'Details')}</h2>
      <table>
        <thead><tr><th>{t('التاريخ', 'Date')}</th><th>{t('العنصر', 'Item')}</th><th>{t('النوع', 'Type')}</th><th>{t('المدة', 'Length')}</th></tr></thead>
        <tbody>{rows.map((x) => <tr key={x.key}><td>{x.time ? date(x.time) : '—'}</td><td><bdi>{t(x.item.name)}</bdi></td><td>{t(kinds[x.key[0] as Kind])}</td><td>{x.item.seconds ? clock(x.item.seconds) : '—'}</td></tr>)}</tbody>
      </table>
      <p className="by">{t('سجل شخصي يكتبه المتعلم بنفسه، وليس شهادة.', 'A personal record kept by the learner, not a certificate.')}</p>
    </section>
  )
}

/** On the home page, only once there is something to continue. */
export function Resume() {
  const { t } = useApp()
  const log = useLog()
  const started = Object.keys(log).length > 0 || Object.values(loadProgress()).some((p) => p.done.length)
  const [first] = nextUp(log, 1)
  if (!started || !first) return null
  const week = weekly(log, Date.now(), 1)[0].count
  const goal = loadGoal()
  return (
    <div className="resume">
      <Ring n={week} of={goal} size={56} />
      <div><small>{t(`هذا الأسبوع: ${week} من ${goal} · ${first.why.ar}`, `This week: ${week} of ${goal} · ${first.why.en}`)}</small><ItemLink item={first.item} /></div>
      <a className="btn quiet" href="#progress">{t('تقدمي', 'My progress')}</a>
    </div>
  )
}

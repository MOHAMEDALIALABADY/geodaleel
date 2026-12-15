import { useState, type ReactNode } from 'react'
import { guides, type Guide, type Outcome } from '../content/guides'
import { assess, questions, scale, type Answers } from '../content/maturity'
import { solutions } from '../content/solutions'
import { store, useApp } from '../lib/app'
import { accuracy, numbers, parseErrors, readings, sampleSize, scaleRules, toUtm, wilson, type Reading } from '../lib/geo'
import type { L } from '../lib/types'

const parts: { id: string; name: L; text: L; view: () => ReactNode }[] = [
  { id: 'assess', name: { ar: 'تقييم نضج GIS', en: 'GIS maturity check' }, text: { ar: '12 سؤالًا تعطيك درجة إدارتك وأول ثلاث أولويات.', en: '12 questions give your department’s score and its first three priorities.' }, view: Assess },
  { id: 'guides', name: { ar: 'أدلة القرار', en: 'Decision guides' }, text: { ar: 'أين أخزّن؟ أي تطبيق ميداني؟ كيف أؤتمت؟ لماذا لا تنطبق الطبقات؟', en: 'Where to store, which field app, how to automate, why layers do not line up.' }, view: Guides },
  { id: 'coords', name: { ar: 'طبيب الإحداثيات', en: 'Coordinate doctor' }, text: { ar: 'الصق رقمين مجهولين واعرف ما هما وأي منطقة UTM ورمز EPSG.', en: 'Paste two unknown numbers and learn what they are, the UTM zone and EPSG code.' }, view: Coords },
  { id: 'accuracy', name: { ar: 'حاسبة الدقة RMSE', en: 'RMSE accuracy' }, text: { ar: 'تحسب الدقة من نقاط التحقق، وتفرّق بين الإزاحة المنتظمة والخطأ العشوائي.', en: 'Works out accuracy from check points and tells a steady shift from random error.' }, view: AccuracyTool },
  { id: 'scale', name: { ar: 'المقياس والدقة', en: 'Scale and resolution' }, text: { ar: 'ما الدقة وحجم البكسل المناسبان لمقياس خريطتك؟', en: 'What accuracy and pixel size suit your map scale?' }, view: ScaleTool },
  { id: 'sample', name: { ar: 'عينة فحص الجودة', en: 'QC sample' }, text: { ar: 'كم عنصرًا تفحص، وماذا يعني عدد الأخطاء التي وجدتها؟', en: 'How many features to check, and what the errors you found mean.' }, view: SampleTool },
]

export function Expert({ id }: { id?: string }) {
  const { t } = useApp()
  const part = parts.find((p) => p.id === id)
  const View = part?.view
  return (
    <>
      <h1>{t('ركن الخبير', 'Expert corner')}</h1>
      <p className="lead">{t('أدوات للقرارات التي يصعب التراجع عنها: المرجع المكاني، والدقة، والتخزين، وترتيب الأولويات. كل الحساب في متصفحك.', 'Tools for decisions that are hard to undo: spatial reference, accuracy, storage and priorities. Everything runs in your browser.')}</p>
      <div className="chips parts">
        {parts.map((p) => <a key={p.id} href={`#expert--${p.id}`} aria-current={p.id === id ? 'page' : undefined}>{t(p.name)}</a>)}
      </div>
      {part && View ? (
        <section className="tool" key={part.id}>
          <h2>{t(part.name)}</h2>
          <p className="sub">{t(part.text)}</p>
          <View />
        </section>
      ) : (
        <ExpertCards />
      )}
    </>
  )
}

export function ExpertCards() {
  const { t } = useApp()
  return (
    <div className="cards tools">
      {parts.map((p) => <a key={p.id} className="card" href={`#expert--${p.id}`}><h3>{t(p.name)}</h3><p>{t(p.text)}</p></a>)}
    </div>
  )
}

const SolutionLink = ({ id }: { id: string }) => {
  const { t } = useApp()
  const s = solutions.find((x) => x.id === id)!
  return <a href={`#solutions--${id}`}>{t('الحل المقترح', 'Suggested solution')}: {t(s.title)}</a>
}

function Assess() {
  const { t, num } = useApp()
  const [a, setA] = useState<Answers>(() => store.get<Answers>('maturity', {}))
  const r = assess(a)
  const set = (id: string, v: number) => {
    const next = { ...a, [id]: v }
    setA(next)
    store.set('maturity', next)
  }
  return (
    <div className="split">
      <ol className="quiz">
        {questions.map((x) => (
          <li key={x.id}>
            <fieldset>
              <legend><small>{t(x.area)}</small>{t(x.text)}</legend>
              <div className="opts">
                {scale.map((s, i) => (
                  <label key={i}><input type="radio" name={x.id} checked={a[x.id] === i} onChange={() => set(x.id, i)} /><span>{t(s)}</span></label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <div className="result stuck" aria-live="polite">
        {r.complete ? (
          <>
            <p className="big">{num(r.score)}<small> / 100</small></p>
            <p className="verdict">{t(r.stage.name)}</p>
            <p>{t(r.stage.text)}</p>
            <h3>{t('ابدأ بهذا الترتيب', 'Start in this order')}</h3>
            {r.priorities.length ? (
              <ol className="steps">{r.priorities.map((p) => <li key={p.id}><span><b>{t(p.area)}</b><br /><SolutionLink id={p.solution} /></span></li>)}</ol>
            ) : <p>{t('لا توجد فجوة عاجلة. ابدأ بقياس ما تطبقه بالفعل.', 'No urgent gap. Start measuring what you already do.')}</p>}
          </>
        ) : (
          <p>{t(`أجبت عن ${r.answered} من ${questions.length}. أكمل الأسئلة لتظهر الدرجة والأولويات.`, `${r.answered} of ${questions.length} answered. Finish to see your score and priorities.`)}</p>
        )}
        {r.answered > 0 && <button className="btn quiet" onClick={() => { setA({}); store.set('maturity', {}) }}>{t('ابدأ من جديد', 'Start again')}</button>}
        <details>
          <summary>{t('كيف تُحسب الدرجة', 'How the score works')}</summary>
          <p>{t('لكل سؤال وزن خطر من 1 إلى 3 وضعناه نحن، وأعلاها للاستعادة والأمن والمرجع المكاني ومصدر الحقيقة والجودة. هذا تقييم ذاتي لترتيب الأولويات، وليس شهادة أو معيارًا رسميًا.', 'Each question has a risk weight from 1 to 3 that we set, highest for recovery, security, spatial reference, source of truth and quality. It is a self-check for setting priorities, not a certificate or formal standard.')}</p>
        </details>
      </div>
    </div>
  )
}

function Guides() {
  const { t } = useApp()
  const [g, setG] = useState(guides[0])
  return (
    <>
      <div className="chips" role="group" aria-label={t('الدليل', 'Guide')}>
        {guides.map((x) => <button key={x.id} aria-pressed={x === g} onClick={() => setG(x)}>{t(x.title)}</button>)}
      </div>
      <GuideRun key={g.id} g={g} />
    </>
  )
}

function GuideRun({ g }: { g: Guide }) {
  const { t } = useApp()
  const [path, setPath] = useState<number[]>([])
  const asked: { key: string; choice?: number }[] = []
  let step: string | Outcome = g.start
  for (let i = 0; typeof step === 'string'; i++) {
    asked.push({ key: step, choice: path[i] })
    if (path[i] === undefined) break
    step = g.asks[step].choices[path[i]].to
  }
  const end = typeof step === 'string' ? null : step
  return (
    <div className="guide">
      {asked.map(({ key, choice }, i) => (
        <fieldset key={key}>
          <legend>{t(g.asks[key].text)}</legend>
          <div className="opts">
            {g.asks[key].choices.map((c, j) => (
              <label key={j}><input type="radio" name={`${g.id}-${key}`} checked={choice === j} onChange={() => setPath([...path.slice(0, i), j])} /><span>{t(c.text)}</span></label>
            ))}
          </div>
        </fieldset>
      ))}
      {end && (
        <div className="result" aria-live="polite">
          <p className="verdict">{t(end.pick)}</p>
          <p>{t(end.why)}</p>
          <SolutionLink id={end.solution} />
        </div>
      )}
    </div>
  )
}

function Coords() {
  const { t, num } = useApp()
  const [text, setText] = useState('24.7136, 46.6753')
  const v = numbers(text)
  const list = v.length === 2 ? readings(v[0], v[1]) : []
  const best = list.filter((r) => r.likely)
  const names: Record<Reading['kind'], string> = {
    geographic: t('درجات: خط طول ثم دائرة عرض', 'Degrees: longitude, then latitude'),
    swapped: t('درجات: دائرة عرض ثم خط طول', 'Degrees: latitude, then longitude'),
    utm: t('UTM: شرق ثم شمال', 'UTM: easting, then northing'),
    'utm-swapped': t('UTM بترتيب معكوس: شمال ثم شرق', 'UTM reversed: northing, then easting'),
    mercator: t('Web Mercator (EPSG:3857)، إحداثيات خرائط الويب', 'Web Mercator (EPSG:3857), used by web maps'),
  }
  const many = best.filter((r) => r.kind.startsWith('utm')).length > 1
  return (
    <>
      <label className="field"><span>{t('الصق رقمين بأي ترتيب', 'Paste two numbers in any order')}</span><input dir="ltr" value={text} onChange={(e) => setText(e.target.value)} /></label>
      <p className="try">{t('جرّب', 'Try')}:
        {['24.7136, 46.6753', '669459.6 2734271.7', '2375926 519940', '5195870 2840000'].map((x) => <button key={x} dir="ltr" onClick={() => setText(x)}>{x}</button>)}
      </p>
      <div aria-live="polite">
        {v.length !== 2 ? <p className="empty">{t('أحتاج رقمين فقط، مثل 24.7136, 46.6753. الدرجات والدقائق غير مدعومة، حوّلها إلى درجات عشرية.', 'Enter exactly two numbers, such as 24.7136, 46.6753. Convert degrees and minutes to decimal degrees first.')}</p>
          : !list.length ? <p className="empty">{t('الرقمان لا يطابقان الدرجات ولا UTM ولا Web Mercator. ربما إحداثيات محلية أو وحدة قياس أخرى. اسأل مصدر البيانات.', 'These match neither degrees, UTM nor Web Mercator. They may be local coordinates or another unit. Ask the data source.')}</p>
          : <>
              {!best.length && <p className="warn">{t('لا توجد قراءة تقع في نطاق السعودية. هذه كل الاحتمالات، ومناطق UTM المعروضة من 36 إلى 40 فقط.', 'No reading falls around Saudi Arabia. All options are listed, with UTM zones 36 to 40 only.')}</p>}
              {many && <p className="warn">{t('أرقام UTM وحدها لا تحدد المنطقة، فالرقمان نفسهما صالحان في أكثر من منطقة. اختر الموقع الذي يطابق مشروعك.', 'UTM numbers alone do not say which zone they belong to; the same pair is valid in several. Choose the place that matches your project.')}</p>}
              <div className="reads">
                {(best.length ? best : list).map((r) => <ReadingCard key={r.kind + r.zone} r={r} name={names[r.kind]} />)}
              </div>
            </>}
      </div>
      <details className="notes">
        <summary>{t('ما الذي لا تعرفه هذه الأداة', 'What this tool cannot know')}</summary>
        <p>{t('لا يمكن معرفة المرجع الجيوديسي من الأرقام. الأداة تفترض WGS 84، فإذا كان المصدر على عين العبد فستجد إزاحة بعشرات إلى مئات الأمتار. حسب سجل EPSG حلّت أنظمة KSA-GRF17 / UTM منذ 2018 محل عين العبد وMTRF-2000. نطاق السعودية هنا مستطيل تقريبي يشمل أجزاء من الدول المجاورة.', 'A datum cannot be read from the numbers. The tool assumes WGS 84; if the source is on Ain el Abd, expect a shift of tens to hundreds of metres. Per the EPSG registry, KSA-GRF17 / UTM replaced Ain el Abd and MTRF-2000 from 2018. The Saudi extent here is a rough rectangle that includes parts of neighbouring countries.')}</p>
      </details>
    </>
  )

  function ReadingCard({ r, name }: { r: Reading; name: string }) {
    const u = toUtm(r.point)
    const z = u.zone
    const north = r.point.lat >= 0
    return (
      <div className="result">
        <p className="verdict">{name}</p>
        <dl>
          <div><dt>{t('دائرة العرض، خط الطول', 'Latitude, longitude')}</dt><dd><bdi dir="ltr">{r.point.lat.toFixed(6)}, {r.point.lon.toFixed(6)}</bdi></dd></div>
          <div><dt>{t('منطقة UTM', 'UTM zone')}</dt><dd><bdi dir="ltr">{r.kind.startsWith('utm') ? r.zone : z}{north ? 'N' : 'S'}</bdi></dd></div>
          {!r.kind.startsWith('utm') && <div><dt>{t('شرق، شمال', 'Easting, northing')}</dt><dd><bdi dir="ltr">{num(u.e, 2)}, {num(u.n, 2)}</bdi></dd></div>}
          <div><dt>WGS 84 / UTM</dt><dd><bdi>EPSG:{(north ? 32600 : 32700) + (r.kind.startsWith('utm') ? r.zone : z)}</bdi></dd></div>
          {r.likely && (r.kind.startsWith('utm') ? r.zone : z) >= 36 && (
            <>
              <div><dt>KSA-GRF17 / UTM</dt><dd><bdi>EPSG:{9320 + (r.kind.startsWith('utm') ? r.zone : z)}</bdi></dd></div>
              <div><dt>{t('عين العبد / UTM (قديم)', 'Ain el Abd / UTM (old)')}</dt><dd><bdi>EPSG:{20400 + (r.kind.startsWith('utm') ? r.zone : z)}</bdi></dd></div>
            </>
          )}
        </dl>
        <a href={`https://www.openstreetmap.org/?mlat=${r.point.lat.toFixed(6)}&mlon=${r.point.lon.toFixed(6)}#map=13/${r.point.lat.toFixed(5)}/${r.point.lon.toFixed(5)}`} target="_blank" rel="noreferrer">{t('افتح الموقع في OpenStreetMap', 'Open in OpenStreetMap')}</a>
      </div>
    )
  }
}

const sample = `0.12 -0.08
0.09 0.05
0.15 -0.02
0.07 0.11
0.18 -0.06
0.11 0.03
0.14 -0.10
0.06 0.08`

function AccuracyTool() {
  const { t, num } = useApp()
  const [text, setText] = useState(sample)
  const [surveyText, setSurvey] = useState('0.02')
  const { errors, bad } = parseErrors(text)
  const survey = numbers(surveyText)[0] ?? 0
  const r = accuracy(errors, Math.abs(survey))
  const reach = r ? Math.max(r.max, r.rh) * 1.15 || 1 : 1
  const m = (n: number) => `${num(n, 3)} ${t('م', 'm')}`
  return (
    <div className="split">
      <div className="form">
        <label className="field wide"><span>{t('نقاط التحقق، نقطة في كل سطر (أرقام المثال تجريبية)', 'Check points, one per line (sample figures)')}</span>
          <textarea dir="ltr" rows={10} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <p className="sub">{t('اكتب فرقي الشرق والشمال بالمتر، أو أربعة أرقام: المقاس شرقًا وشمالًا ثم المرجعي شرقًا وشمالًا. بلا فواصل آلاف.', 'Enter the easting and northing differences in metres, or four numbers: measured E and N, then reference E and N. No thousands separators.')}</p>
        <label className="field"><span>{t('دقة الرفع المساحي لنقاط التحقق (RMSE بالمتر)', 'Accuracy of the check point survey (RMSE, m)')}</span><input dir="ltr" inputMode="decimal" value={surveyText} onChange={(e) => setSurvey(e.target.value)} /></label>
        {bad.length > 0 && <p className="warn">{t(`أسطر لم تُحسب: ${bad.join('، ')}. يلزم رقمان أو أربعة.`, `Lines skipped: ${bad.join(', ')}. Use two or four numbers.`)}</p>}
      </div>
      <div className="result" aria-live="polite">
        {r ? (
          <>
            <p className="big">{m(r.total)}</p>
            <p>{t('الدقة الأفقية للمنتج (RMSE) شاملة خطأ نقاط التحقق', 'Product horizontal accuracy (RMSE), check point error included')}</p>
            <p className="verdict">{r.biased
              ? t(`توجد إزاحة منتظمة: ${num(r.mx, 3)} شرقًا و${num(r.my, 3)} شمالًا. ابحث عن سبب في المرجع أو التحويل قبل قبول البيانات.`, `There is a steady shift: ${num(r.mx, 3)} east, ${num(r.my, 3)} north. Look for a datum or transformation cause before accepting the data.`)
              : t('الخطأ عشوائي ولا تظهر إزاحة منتظمة واضحة.', 'The error looks random, with no clear steady shift.')}</p>
            <svg className="scatter" viewBox="-110 -110 220 220" role="img" aria-label={t('توزيع أخطاء النقاط حول الصفر مع دائرة RMSE', 'Point errors around zero with the RMSE circle')}>
              <circle r={(r.rh / reach) * 100} className="rmse" />
              <path d="M-105 0H105M0-105V105" className="axis" />
              {errors.map(([x, y], i) => <circle key={i} cx={(x / reach) * 100} cy={(-y / reach) * 100} r="3.5" className="err" />)}
              <circle cx={(r.mx / reach) * 100} cy={(-r.my / reach) * 100} r="5" className="mean" />
            </svg>
            <p><small>{t('الشمال للأعلى. الدائرة هي RMSE، والنقطة البرتقالية متوسط الخطأ.', 'North is up. The circle is the RMSE; the orange point is the mean error.')}</small></p>
            <dl>
              <div><dt>{t('عدد النقاط', 'Points')}</dt><dd>{r.n}</dd></div>
              <div><dt>RMSE {t('شرق / شمال', 'E / N')}</dt><dd><bdi>{m(r.rx)} / {m(r.ry)}</bdi></dd></div>
              <div><dt>{t('RMSE الأفقي قبل إضافة خطأ الرفع', 'Horizontal RMSE before survey error')}</dt><dd><bdi>{m(r.rh)}</bdi></dd></div>
              <div><dt>{t('أكبر خطأ', 'Largest error')}</dt><dd><bdi>{m(r.max)}</bdi></dd></div>
            </dl>
            {r.n < 30 && <p className="warn">{t('أقل من 30 نقطة. الإصدار الثاني من معيار ASPRS يطلب 30 نقطة على الأقل، فاذكر العدد الفعلي في تقريرك.', 'Fewer than 30 points. ASPRS Edition 2 asks for at least 30, so state the real count in your report.')}</p>}
            <details><summary>{t('ملاحظة عن المعيار', 'About the standard')}</summary><p>{t('يعتمد إصدار ASPRS الثاني (2023، وتحديثه 2024) على RMSE وحده، وألغى مستوى الثقة 95%. إذا كان عقدك يشير إلى NSSDA القديم فاطلب توضيح المعيار قبل التقرير.', 'ASPRS Edition 2 (2023, updated 2024) uses RMSE alone and dropped the 95% confidence level. If your contract cites the older NSSDA, settle the standard before reporting.')}</p></details>
          </>
        ) : <p>{t('أدخل نقطتين على الأقل.', 'Enter at least two points.')}</p>}
      </div>
    </div>
  )
}

function ScaleTool() {
  const { t, num } = useApp()
  const [text, setText] = useState('5000')
  const n = numbers(text)
  const d = n[n.length - 1]
  const ok = d >= 100 && d <= 1e8
  const r = ok ? scaleRules(d) : null
  const size = (m: number) => (m < 1 ? `${num(m * 100, 1)} ${t('سم', 'cm')}` : `${num(m, 2)} ${t('م', 'm')}`)
  return (
    <div className="split">
      <div className="form">
        <label className="field"><span>{t('مقام المقياس (1 إلى ...)', 'Scale denominator (1 to ...)')}</span><input dir="ltr" inputMode="numeric" value={text} onChange={(e) => setText(e.target.value)} /></label>
        <p className="try">{t('جرّب', 'Try')}:{[500, 1000, 5000, 25000, 100000].map((x) => <button key={x} onClick={() => setText(String(x))}><bdi>1:{num(x)}</bdi></button>)}</p>
      </div>
      <div className="result" aria-live="polite">
        {r ? (
          <>
            <p className="verdict"><bdi>1:{num(d)}</bdi></p>
            <dl>
              <div><dt>{t('خطأ أفقي مسموح حسب NMAS 1947', 'Horizontal tolerance, NMAS 1947')}</dt><dd><bdi>{size(r.nmas)}</bdi></dd></div>
              <div><dt>{t('أكبر بكسل مناسب (قاعدة Tobler)', 'Largest suitable pixel (Tobler’s rule)')}</dt><dd><bdi>{size(r.pixel)}</bdi></dd></div>
              <div><dt>{t('عرض خط سمكه 0.5 مم على الأرض', 'Ground width of a 0.5 mm line')}</dt><dd><bdi>{size(r.line)}</bdi></dd></div>
            </dl>
            <p>{t('التكبير لا يزيد الدقة. بيانات جُمعت لمقياس 1:25,000 تبقى بدقته حتى لو عرضتها على 1:1,000.', 'Zooming in adds no accuracy. Data captured for 1:25,000 keeps that accuracy even when shown at 1:1,000.')}</p>
            <details><summary>{t('مصدر القواعد', 'Where the rules come from')}</summary><p>{t('NMAS: لا يتجاوز 90% من النقاط الواضحة 1/30 بوصة على الخريطة للمقاييس الأكبر من 1:20,000، و1/50 بوصة لغيرها. وهو معيار قديم للخرائط الورقية، مفيد للتقدير لا للتعاقد. قاعدة Tobler: اقسم المقام على 2000 لتحصل على حجم البكسل بالمتر.', 'NMAS: 90% of well-defined points within 1/30 inch on the map for scales larger than 1:20,000, and 1/50 inch otherwise. It is an old paper-map standard, good for estimates and not for contracts. Tobler’s rule: divide the denominator by 2,000 for pixel size in metres.')}</p></details>
          </>
        ) : <p>{t('أدخل مقام مقياس بين 100 و100,000,000.', 'Enter a denominator between 100 and 100,000,000.')}</p>}
      </div>
    </div>
  )
}

function SampleTool() {
  const { t, num } = useApp()
  const [v, setV] = useState({ total: '12000', expect: '5', margin: '2', checked: '', wrong: '' })
  const n = (k: keyof typeof v) => numbers(v[k])[0]
  const total = n('total'), p = n('expect') / 100, m = n('margin') / 100
  const ok = total >= 1 && p > 0 && p < 1 && m > 0 && m < 1
  const size = ok ? sampleSize(Math.round(total), p, m) : 0
  const checked = n('checked'), wrong = n('wrong')
  const found = checked >= 1 && wrong >= 0 && wrong <= checked ? wilson(wrong, checked) : null
  const field = (k: keyof typeof v, name: string) => (
    <label className="field"><span>{name}</span><input dir="ltr" inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></label>
  )
  const pct = (x: number) => `${num(x * 100, 1)}%`
  return (
    <div className="split">
      <div className="form">
        {field('total', t('عدد العناصر في التسليم', 'Features in the delivery'))}
        {field('expect', t('نسبة الخطأ المتوقعة %', 'Expected error rate %'))}
        {field('margin', t('هامش مقبول للتقدير ± %', 'Acceptable margin ± %'))}
        <h3>{t('بعد الفحص', 'After checking')}</h3>
        {field('checked', t('عدد ما فحصته', 'Features checked'))}
        {field('wrong', t('عدد الأخطاء', 'Errors found'))}
      </div>
      <div className="result" aria-live="polite">
        {ok ? <><p className="big">{num(size)}</p><p>{t('عنصرًا تختارها عشوائيًا من كامل التسليم، بثقة 95%', 'features picked at random from the whole delivery, at 95% confidence')}</p></>
          : <p>{t('أدخل عددًا أكبر من صفر، ونسبًا بين 0 و100.', 'Enter a count above zero and rates between 0 and 100.')}</p>}
        {found && <p className="verdict">{t(`نسبة الخطأ في التسليم بين ${pct(found[0])} و${pct(found[1])} بثقة 95%.`, `The delivery’s error rate is between ${pct(found[0])} and ${pct(found[1])} at 95% confidence.`)}</p>}
        {found && wrong === 0 && <p>{t('صفر أخطاء في العينة لا يعني صفرًا في التسليم. قارن الحد الأعلى بما يسمح به عقدك.', 'Zero errors in the sample does not mean zero in the delivery. Compare the upper limit with what your contract allows.')}</p>}
        <p>{t('لا تختر العينة بالنظر ولا من منطقة واحدة. إذا كانت الأخطاء تتركز عند محرر أو حي معين فخذ عينة مستقلة لكل مجموعة.', 'Do not pick the sample by eye or from one area. If errors cluster by editor or district, sample each group separately.')}</p>
      </div>
    </div>
  )
}

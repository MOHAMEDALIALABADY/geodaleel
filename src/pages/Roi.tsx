import { useState } from 'react'
import { depth } from '../content/depth'
import { solutions } from '../content/solutions'
import { sandboxed, useApp } from '../lib/app'
import { pick } from '../lib/data'
import { parseRoi, roi, type RoiInput } from '../lib/roi'
import { site } from '../site'

const empty: Record<keyof RoiInput, string> = { tasks: '', before: '', after: '', rate: '', running: '', setup: '' }
const currencies = ['SAR', 'AED', 'EGP', 'QAR', 'KWD', 'USD', 'EUR']

export function Roi({ id }: { id?: string }) {
  const { t, num } = useApp()
  const [chosen, setChosen] = useState(solutions.some((s) => s.id === id) ? id! : solutions[0].id)
  const [cur, setCur] = useState(site.defaultCurrency)
  const [plan, setPlan] = useState(false)
  const [raw, setRaw] = useState(empty)
  const s = solutions.find((x) => x.id === chosen)!
  const input = parseRoi(raw)
  const r = input && roi(input)
  const money = (n: number) => `${num(n)} ${cur}`

  const fields: [keyof RoiInput, string, string][] = [
    ['tasks', t('عدد المهام في الشهر', 'Tasks per month'), t('مهمة', 'tasks')],
    ['before', t('دقائق المهمة الآن', 'Minutes per task now'), t('دقيقة', 'min')],
    ['after', t('دقائق المهمة بعد الحل، مع المراجعة', 'Minutes per task after, with review'), t('دقيقة', 'min')],
    ['rate', t('تكلفة ساعة العمل', 'Cost of one work hour'), cur],
    ['running', t('تكلفة التشغيل الشهرية', 'Monthly running cost'), cur],
    ['setup', t('تكلفة التأسيس مرة واحدة', 'One-time setup cost'), cur],
  ]

  const verdict = r && (
    r.hours <= 0 ? t('الحل لا يوفر وقتًا بهذه الأرقام. راجع دقائق المهمة بعد الحل.', 'The plan saves no time with these numbers. Check the minutes after.')
    : r.net <= 0 ? t('الوقت الموفر لا يغطي تكلفة التشغيل الشهرية.', 'The time saved does not cover the monthly running cost.')
    : r.firstYear < 0 ? t(`يسترد تكلفته، لكن بعد أكثر من سنة. مدة الاسترداد بالأشهر: ${num(r.payback!, 1)}`, `It pays back, but after more than a year (${num(r.payback!, 1)} months).`)
    : r.payback === 0 ? t('لا توجد تكلفة تأسيس، فالعائد يبدأ من الشهر الأول.', 'There is no setup cost, so the return starts in month one.')
    : t(`الحل يسترد تكلفته. مدة الاسترداد بالأشهر: ${num(r.payback!, 1)}`, `It recovers the setup cost in ${num(r.payback!, 1)} months.`)
  )
  const rows: [string, string][] = r ? [
    [t('ساعات موفرة شهريًا', 'Hours saved per month'), num(r.hours, 1)],
    [t('قيمة الوقت الموفر شهريًا', 'Monthly value of time saved'), money(r.gross)],
    [t('صافي العائد الشهري', 'Net monthly return'), money(r.net)],
    [t('صافي السنة الأولى بعد التأسيس', 'First-year net after setup'), money(r.firstYear)],
  ] : []

  return (
    <>
      <h1>{t('هل يستحق الحل التنفيذ؟', 'Is it worth doing?')}</h1>
      <p className="lead">{t('أدخل أرقامك الفعلية. كل الحساب يتم في متصفحك ولا يُرسل إلى أي مكان.', 'Enter your real numbers. Everything is calculated in your browser and sent nowhere.')}</p>
      <div className="split roi">
        <form onSubmit={(e) => e.preventDefault()}>
          <label className="field wide">
            <span>{t('المشكلة', 'Problem')}</span>
            <select value={chosen} onChange={(e) => setChosen(e.target.value)}>
              {solutions.map((x) => <option key={x.id} value={x.id}>{t(x.title)}</option>)}
            </select>
          </label>
          <label className="field wide">
            <span>{t('العملة (تغيّر التسمية فقط)', 'Currency (label only)')}</span>
            <select value={cur} onChange={(e) => setCur(e.target.value)}>{currencies.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          {fields.map(([key, name, unit]) => (
            <label className="field" key={key}>
              <span>{name}</span>
              <span className="unit">
                <input inputMode="decimal" value={raw[key]} onChange={(e) => setRaw({ ...raw, [key]: e.target.value })} />
                <i>{unit}</i>
              </span>
            </label>
          ))}
        </form>
        <div className="result" aria-live="polite">
          {r ? (
            <>
              <p className="verdict">{verdict}</p>
              <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><bdi>{v}</bdi></dd></div>)}</dl>
            </>
          ) : (
            <p>{t('أكمل الحقول الستة لتظهر النتيجة. اكتب 0 إذا لم توجد تكلفة.', 'Fill in all six fields to see the result. Enter 0 where there is no cost.')}</p>
          )}
          <button className="btn" onClick={() => (sandboxed ? setPlan(!plan) : print())}>{sandboxed ? t('اعرض الخطة', 'Show the plan') : t('اطبع الخطة أو احفظها PDF', 'Print the plan or save as PDF')}</button>
          <details>
            <summary>{t('طريقة الحساب', 'How it is calculated')}</summary>
            <p>{t('الساعات = المهام × (الدقائق الآن − الدقائق بعد) ÷ 60. الصافي الشهري = الساعات × تكلفة الساعة − التشغيل. صافي السنة الأولى = الصافي × 12 − التأسيس. لا يشمل الحساب تحسن الجودة ولا وقت التدريب إلا إذا أضفته للتأسيس.', 'Hours = tasks × (minutes now − minutes after) ÷ 60. Monthly net = hours × hourly cost − running cost. First-year net = monthly net × 12 − setup. Quality gains and training time are not included unless you add training to setup.')}</p>
          </details>
        </div>
      </div>

      <section className={plan ? 'plan shown' : 'plan'} aria-hidden={!plan}>
        <h1>{t(s.title)}</h1>
        <p>{t(s.summary)}</p>
        <p><b>{t('الأدوات', 'Tools')}:</b> <bdi dir="ltr">{s.tools.join(' → ')}</bdi></p>
        <h2>{t('خطوات التنفيذ', 'Steps')}</h2>
        <ol>{s.steps.map((x) => <li key={x.en}>{t(x)}</li>)}</ol>
        <p><b>{t('معيار النجاح', 'Success check')}:</b> {t(s.check)}</p>
        <p><b>{t('انتبه', 'Watch out')}:</b> {t(s.caution)}</p>
        <p><b>{t('لا تبدأ به إذا', 'Do not start this if')}:</b> {t(depth[s.id].avoid)}</p>
        <p><b>{t('ما تحتاجه قبل البدء', 'What you need first')}:</b> {t(depth[s.id].need)}</p>
        <p><b>{t('ما يغفله كثيرون', 'What many teams miss')}:</b> {t(depth[s.id].insight)}</p>
        {r && (
          <>
            <h2>{t('تقدير العائد', 'Estimated return')}</h2>
            <p>{verdict}</p>
            <table><tbody>
              {fields.map(([k, name, unit]) => <tr key={k}><td>{name}</td><td><bdi>{num(input![k], 2)}</bdi> {unit}</td></tr>)}
              {rows.map(([k, v]) => <tr key={k}><th>{k}</th><th><bdi>{v}</bdi></th></tr>)}
            </tbody></table>
          </>
        )}
        <h2>{t('الشروحات', 'Tutorials')}</h2>
        <ul>{pick(s.videos).map((v) => <li key={v.id}><span dir="auto">{v.title}</span><br /><bdi>https://youtu.be/{v.id}</bdi></li>)}</ul>
        <p className="by">{t(site.name)} · {new Date().toLocaleDateString('en-CA')} · {t('الأرقام تقديرية ومبنية على ما أدخلته.', 'Figures are estimates based on what you entered.')}</p>
      </section>
    </>
  )
}

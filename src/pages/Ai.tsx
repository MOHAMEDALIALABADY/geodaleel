import { useState } from 'react'
import { areas, checked, gate, official, people, slots, uses, ways, type Area, type Slot } from '../content/ai'
import { solutions } from '../content/solutions'
import { store, useApp } from '../lib/app'
import { SinglePath } from './Paths'

export function Ai() {
  const { t } = useApp()
  return (
    <>
      <h1>{t('الذكاء الاصطناعي وClaude في عمل GIS', 'AI and Claude in GIS work')}</h1>
      <p className="lead">{t('متى تستخدمه، وأوامر جاهزة تعدلها على بياناتك، ومن ينشر أدوات مفيدة على GitHub، وكيف تحمي بيانات جهتك.', 'When to use it, ready prompts you fit to your data, who publishes useful tools on GitHub, and how to protect your organisation’s data.')}</p>
      <div className="chips parts">
        {[['prompts', t('الأوامر الجاهزة', 'Prompts')], ['gate', t('هل أشارك البيانات؟', 'Can I share this data?')], ['people', t('متخصصون على GitHub', 'Specialists on GitHub')], ['official', t('الجديد من Esri', 'New from Esri')], ['learn', t('مسار التعلّم', 'Learning path')]].map(([id, name]) => (
          <button key={id} onClick={() => document.getElementById(`ai-${id}`)?.scrollIntoView()}>{name}</button>
        ))}
      </div>

      <section className="block">
        <h2>{t('أربع طرق، من الأبسط إلى الأقوى', 'Four ways, simplest first')}</h2>
        <ol className="ways">
          {ways.map((w) => (
            <li key={w.name.en}>
              <h3>{t(w.name)}</h3>
              <p>{t(w.what)}</p>
              <p><b>{t('مناسبة', 'Fits')}:</b> {t(w.fit)}</p>
              <p><b>{t('الخطر', 'Risk')}:</b> {t(w.risk)}</p>
            </li>
          ))}
        </ol>
      </section>

      <Prompts />
      <DataGate />
      <People />

      <section className="block" id="ai-official">
        <h2>{t('الجديد من Esri', 'New from Esri')}</h2>
        <ul className="rows">{official.map((o) => <li key={o.text.en}><p>{t(o.text)} <a href={o.url} target="_blank" rel="noreferrer">{o.by}</a></p></li>)}</ul>
        <p className="sub">{t(`راجعنا هذه المصادر في ${checked}. هذا المجال يتغير كل شهر.`, `Sources checked on ${checked}. This area changes every month.`)}</p>
      </section>

      <section className="block" id="ai-learn">
        <h2>{t('مسار التعلّم', 'Learning path')}</h2>
        <p className="sub">{t('يبدأ بشروحات عربية، ثم حالة يعرض فيها الفيديو ما أخطأ فيه الوكيل وكيف اكتُشف.', 'Starts with Arabic lessons, then a case that shows what the agent got wrong and how it was caught.')}</p>
        <SinglePath id="ai" />
      </section>
    </>
  )
}

function Prompts() {
  const { t } = useApp()
  const [id, setId] = useState(uses[0].id)
  const [v, setV] = useState<Record<Slot, string>>(() => ({ ...Object.fromEntries(slots.map((s) => [s.id, s.sample])) as Record<Slot, string>, ...store.get<Partial<Record<Slot, string>>>('slots', {}) }))
  const [copied, setCopied] = useState('')
  const u = uses.find((x) => x.id === id)!
  const text = t(u.prompt).replace(/\{(\w+)\}/g, (_, k: Slot) => v[k]?.trim() || `[${t(slots.find((s) => s.id === k)!.name)}]`)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(t('نُسخ الأمر.', 'Prompt copied.'))
    } catch {
      setCopied(t('تعذر النسخ. حدد النص وانسخه يدويًا.', 'Copy failed. Select the text and copy it by hand.'))
    }
  }
  return (
    <section className="block" id="ai-prompts">
      <h2>{t('أوامر جاهزة على مقاس بياناتك', 'Prompts fitted to your data')}</h2>
      <p className="sub">{t('غيّر الحقول مرة واحدة فتتغير كل الأوامر. ما بين القوسين المربعين تكمله أنت. القيم المعروضة مثال.', 'Change the fields once and every prompt updates. Fill in what is in square brackets. The values shown are an example.')}</p>
      <div className="split">
        <div className="form">
          <label className="field wide"><span>{t('المهمة', 'Task')}</span>
            <select value={id} onChange={(e) => { setId(e.target.value); setCopied('') }}>{uses.map((x) => <option key={x.id} value={x.id}>{t(x.name)}</option>)}</select>
          </label>
          {slots.map((s) => (
            <label key={s.id} className="field wide"><span>{t(s.name)}</span>
              <input dir="auto" value={v[s.id]} onChange={(e) => { const next = { ...v, [s.id]: e.target.value }; setV(next); store.set('slots', next); setCopied('') }} />
            </label>
          ))}
          <p className="warn">{t('لا تكتب هنا كلمات مرور ولا عناوين خوادم ولا بيانات أشخاص.', 'Leave out passwords, server addresses and personal data.')}</p>
        </div>
        <div className="result">
          <pre className="prompt" dir="auto">{text}</pre>
          <p><button className="btn" onClick={copy}>{t('انسخ الأمر', 'Copy prompt')}</button> <span aria-live="polite">{copied}</span></p>
          <h3>{t('تحقق قبل الاعتماد', 'Check before you rely on it')}</h3>
          <p>{t(u.verify)}</p>
          <a href={`#solutions--${u.solution}`}>{t('الحل المرتبط', 'Related solution')}: {t(solutions.find((s) => s.id === u.solution)!.title)}</a>
        </div>
      </div>
    </section>
  )
}

function DataGate() {
  const { t } = useApp()
  const [data, setData] = useState<'public' | 'internal' | 'restricted' | ''>('')
  const [approved, setApproved] = useState<boolean | null>(null)
  const [copy, setCopy] = useState<boolean | null>(null)
  const g = gate(data, copy, approved)
  const yesNo = (name: string, value: boolean | null, set: (b: boolean) => void) => (
    <div className="opts">
      {[true, false].map((b) => <label key={String(b)}><input type="radio" name={name} checked={value === b} onChange={() => set(b)} /><span>{b ? t('نعم', 'Yes') : t('لا', 'No')}</span></label>)}
    </div>
  )
  return (
    <section className="block" id="ai-gate">
      <h2>{t('هل أشارك هذه البيانات مع المساعد؟', 'Can I share this data with an assistant?')}</h2>
      <div className="guide">
        <fieldset>
          <legend>{t('ما تصنيف البيانات لدى جهتك؟', 'How does your organisation classify the data?')}</legend>
          <div className="opts">
            {([['public', t('عامة ومنشورة', 'Public')], ['internal', t('داخلية', 'Internal')], ['restricted', t('مقيدة أو شخصية أو بنية تحتية حساسة', 'Restricted, personal or sensitive infrastructure')]] as const).map(([k, name]) => (
              <label key={k}><input type="radio" name="class" checked={data === k} onChange={() => setData(k)} /><span>{name}</span></label>
            ))}
          </div>
        </fieldset>
        {data === 'internal' && <fieldset><legend>{t('هل وافقت جهتك على هذه الأداة ولهذا النوع من البيانات؟', 'Has your organisation approved this tool for this type of data?')}</legend>{yesNo('approved', approved, setApproved)}</fieldset>}
        {(data === 'public' || (data === 'internal' && approved)) && <fieldset><legend>{t('هل تعمل على نسخة منفصلة عن الإنتاج؟', 'Are you working on a copy, apart from production?')}</legend>{yesNo('copy', copy, setCopy)}</fieldset>}
        <div aria-live="polite">{g && <p className={`gate ${g.level}`}>{t(g.text)}</p>}</div>
      </div>
      <p className="sub">{t('إرشاد عام ولا يحل محل سياسة جهتك أو الأنظمة المحلية. إذا لم تعرف التصنيف فتعامل معها كمقيدة.', 'General guidance that does not replace your organisation’s policy or local regulations. If you do not know the classification, treat the data as restricted.')}</p>
    </section>
  )
}

function People() {
  const { t, num } = useApp()
  const [area, setArea] = useState<Area | 'all'>('all')
  const shown = people.filter((p) => area === 'all' || p.area === area)
  return (
    <section className="block" id="ai-people">
      <h2>{t('متخصصون ومشاريع على GitHub', 'Specialists and projects on GitHub')}</h2>
      <p className="sub">{t(`قرأنا وثائق كل مشروع في ${checked} ولم نثبّت أيًا منها أو نفحص كودها. النجوم تدل على الانتشار، لا على الأمان.`, `We read each project’s documentation on ${checked} but installed none and audited no code. Stars show popularity, not safety.`)}</p>
      <div className="chips" role="group" aria-label={t('المجال', 'Area')}>
        <button aria-pressed={area === 'all'} onClick={() => setArea('all')}>{t('الكل', 'All')}</button>
        {(Object.keys(areas) as Area[]).map((a) => <button key={a} aria-pressed={area === a} onClick={() => setArea(a)}>{t(areas[a])}</button>)}
      </div>
      <ul className="people">
        {shown.map((p) => (
          <li key={p.url}>
            <h3><a href={p.url} target="_blank" rel="noreferrer" dir="ltr">{p.project}</a></h3>
            <p><b><bdi>{p.name}</bdi></b>{p.role && <small> · {t(p.role)}</small>}{p.arabic && <small> · {t('توثيق عربي', 'Arabic docs')}</small>}</p>
            <p>{t(p.what)}</p>
            <p className="note">{t(p.note)}</p>
            {p.active && <p><small>{t('النجوم', 'Stars')} {num(p.stars!)} · {t('آخر تحديث', 'Last update')} <bdi>{p.active}</bdi> · {p.licence ?? t('بلا رخصة معلنة', 'No stated licence')}</small></p>}
          </li>
        ))}
      </ul>
      <p>{t('ابحث عن الجديد', 'Look for new ones')}: {['qgis mcp', 'arcgis mcp', 'gis claude skill', 'geoai', 'arcpy agent'].map((q) => <a key={q} className="q" dir="ltr" href={`https://github.com/search?type=repositories&s=updated&o=desc&q=${encodeURIComponent(q)}`} target="_blank" rel="noreferrer">{q}</a>)}</p>
    </section>
  )
}

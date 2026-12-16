import { useState } from 'react'
import { Badge, MarkBar, VideoRow } from '../components/bits'
import { firms, firmTopics, places, stageNames, stageOrder, type Firm, type Source } from '../content/firms'
import { solutions } from '../content/solutions'
import { store, useApp } from '../lib/app'
import { pick } from '../lib/data'
import type { L } from '../lib/types'
import { SinglePath } from './Paths'

const evidence: Record<Firm['evidence'], L> = {
  strong: { ar: 'مصادر منشورة جيدة', en: 'Well documented' },
  medium: { ar: 'مصادر منشورة محدودة', en: 'Some public sources' },
  thin: { ar: 'المنشور قليل', en: 'Little published' },
}
const kinds: Record<Source['kind'], L> = {
  case: { ar: 'دراسة حالة', en: 'Case study' },
  talk: { ar: 'محاضرة', en: 'Talk' },
  article: { ar: 'مقال', en: 'Article' },
  slides: { ar: 'عرض تقديمي', en: 'Slides' },
  paper: { ar: 'بحث', en: 'Paper' },
  job: { ar: 'إعلان وظيفة، ربما أُغلق', en: 'Job ad, may be closed' },
}

export function Firms({ id }: { id?: string }) {
  const firm = firms.find((f) => f.id === id)
  return firm ? <FirmPage f={firm} /> : <FirmsHome />
}

function FirmsHome() {
  const { t } = useApp()
  return (
    <>
      <h1>{t('كيف تعمل الشركات الكبرى', 'How the big firms work')}</h1>
      <p className="lead">{t('مسارات عمل GIS لدى شركات هندسة عالمية كما نشرتها هي أو مهندسوها، وأين تجد المزيد بنفسك.', 'GIS workflows at global engineering firms, as published by the firms or their engineers, and where to find more yourself.')}</p>
      <div className="cards">
        {firms.map((f) => (
          <a key={f.id} className="card" href={`#firms--${f.id}`}>
            <small>{t(evidence[f.evidence])}<Badge k={`f:${f.id}`} /></small>
            <h3><bdi>{f.name}</bdi></h3>
            <p>{t(f.summary)}</p>
          </a>
        ))}
      </div>

      <section className="block">
        <h2>{t('المسار المشترك بينها', 'The pattern they share')}</h2>
        <p className="sub">{t('النقطة تعني أن مصدرًا منشورًا ذكر هذه المرحلة. الخانة الفارغة تعني أننا لم نجدها منشورة، لا أن الشركة لا تنفذها.', 'A dot means a public source mentions that stage. An empty cell means we found nothing published, not that the firm skips it.')}</p>
        <div className="scroll">
          <table className="matrix">
            <thead><tr><th scope="col">{t('المرحلة', 'Stage')}</th>{firms.map((f) => <th scope="col" key={f.id}><a href={`#firms--${f.id}`}>{f.name}</a></th>)}</tr></thead>
            <tbody>
              {stageOrder.map((s) => (
                <tr key={s}>
                  <th scope="row">{t(stageNames[s])}</th>
                  {firms.map((f) => <td key={f.id}>{f.flows.some((w) => w.steps.some((x) => x.stage === s)) ? <span className="yes" role="img" aria-label={t('منشور', 'Published')} /> : <span className="sr">{t('غير منشور', 'Not found')}</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="insight">{t('ما تتفق عليه كل هذه الشركات: البيانات تُدمج في GIS واحد ويراها الجميع من المتصفح. الفرق بينها في المعيار والحوكمة، وهما أقل ما يُنشر عنه وأكثر ما يصنع الفارق.', 'All of these firms bring data into one GIS that everyone views in a browser. They differ in standards and governance, which are the least published and matter most.')}</p>
      </section>

      <section className="block">
        <h2>{t('مسار التعلّم', 'Learning path')}</h2>
        <p className="sub">{t('من المفاهيم إلى أمثلة الشركات. تقدمك محفوظ على هذا الجهاز.', 'From concepts to company examples. Progress is kept on this device.')}</p>
        <SinglePath id="firms" />
      </section>

      <Finder />
      <Reading />
      <Notebook />
    </>
  )
}

function FirmPage({ f }: { f: Firm }) {
  const { t } = useApp()
  return (
    <article className="solution">
      <p className="crumb"><a href="#firms">{t('الشركات', 'Firms')}</a> / {t(evidence[f.evidence])}</p>
      <h1><bdi>{f.name}</bdi></h1>
      <p className="lead">{t(f.summary)}</p>
      <MarkBar k={`f:${f.id}`} todo={t('درست مسارات هذه الشركة', 'I studied this firm’s workflows')} />
      <div className="split">
        <div>
          {f.flows.map((w) => (
            <section key={w.name.en} className="flow">
              <h2>{t(w.name)}</h2>
              <ol className="steps">{w.steps.map((x) => <li key={x.text.en}><span><b>{t(stageNames[x.stage])}</b><br />{t(x.text)}</span></li>)}</ol>
              {w.result && <p>{t(w.result)}</p>}
              <p><small>{t('المصدر', 'Source')}: {w.source.map((i) => <a key={i} href={f.sources[i].url} target="_blank" rel="noreferrer">[{i + 1}]</a>)}</small></p>
            </section>
          ))}
        </div>
        <div>
          <h2>{t('ما تنقله إلى عملك', 'What to take to your work')}</h2>
          <p className="insight">{t(f.learn)}</p>
          <h3>{t('تمرين تطبيقي', 'Try it yourself')}</h3>
          <p>{t(f.exercise)}</p>
          <p className="sub">{t('رأينا وتمريننا، وليسا من مصدر الشركة.', 'Our own view and exercise, not from the firm’s source.')}</p>
          <h3>{t('حلول مرتبطة', 'Related solutions')}</h3>
          <ul className="plain">{f.solutions.map((id) => <li key={id}><a href={`#solutions--${id}`}>{t(solutions.find((s) => s.id === id)!.title)}</a></li>)}</ul>
          <h3>{t('المصادر', 'Sources')}</h3>
          <ol className="sources">
            {f.sources.map((s, i) => (
              <li key={s.url}><span>[{i + 1}]</span><span><a href={s.url} target="_blank" rel="noreferrer" dir="ltr">{s.title}</a><br /><small>{t(kinds[s.kind])} · <bdi>{s.by}</bdi>{s.year && <> · {s.year}</>}</small></span></li>
            ))}
          </ol>
          <h3>{t('فيديوهات', 'Videos')}</h3>
          {pick(f.videos).map((v) => <VideoRow key={v.id} video={v} />)}
        </div>
      </div>
      <Finder name={f.name} />
    </article>
  )
}

function Finder({ name }: { name?: string }) {
  const { t } = useApp()
  const [firm, setFirm] = useState(name ?? firms[0].name)
  const [topic, setTopic] = useState(0)
  return (
    <section className="block">
      <h2>{t('أين تجد المسارات المنشورة', 'Where to find published workflows')}</h2>
      <p className="sub">{t('اختر الشركة والموضوع، وكل رابط يفتح بحثًا جاهزًا. يمكنك كتابة أي شركة أخرى.', 'Choose a firm and topic; each link opens a ready search. You can type any other firm.')}</p>
      <div className="pickers">
        <label className="field"><span>{t('الشركة', 'Firm')}</span><input list="firm-names" dir="ltr" value={firm} onChange={(e) => setFirm(e.target.value)} /></label>
        <datalist id="firm-names">{[...firms.map((f) => f.name), 'Arup', 'Arcadis', 'HDR', 'HNTB', 'SYSTRA', 'Dar', 'Hill International'].map((x) => <option key={x} value={x} />)}</datalist>
        <label className="field"><span>{t('الموضوع', 'Topic')}</span>
          <select value={topic} onChange={(e) => setTopic(Number(e.target.value))}>{firmTopics.map((x, i) => <option key={x.q} value={i}>{t(x)}</option>)}</select>
        </label>
      </div>
      <ul className="places">
        {places.map((p) => (
          <li key={p.id}>
            <div><h3>{t(p.name)}</h3><p>{t(p.find)}</p><p><small>{t(p.tip)}</small></p></div>
            <a className="btn quiet" href={p.link(firm.trim() || firms[0].name, firmTopics[topic].q)} target="_blank" rel="noreferrer">{t('ابحث', 'Search')}</a>
          </li>
        ))}
      </ul>
      <p className="warn">{t('تعلّم مما نُشر للعامة فقط. إجراءات الشركة الداخلية وملفات العملاء سرية غالبًا، فلا تطلبها من موظف ولا ترفعها هنا أو في أي مكان عام.', 'Learn only from what is public. Internal procedures and client files are usually confidential: do not ask staff for them or upload them anywhere public.')}</p>
    </section>
  )
}

const questions: L[] = [
  { ar: 'من أين تأتي البيانات، ومن يملكها؟', en: 'Where does the data come from, and who owns it?' },
  { ar: 'ما المعيار: نظام الإحداثيات والهيكل والتسمية؟', en: 'What is the standard: coordinate system, schema, naming?' },
  { ar: 'أين تُفحص، ومن يملك حق الرفض؟', en: 'Where is it checked, and who can reject it?' },
  { ar: 'أين النسخة المعتمدة الوحيدة؟', en: 'Where is the single approved copy?' },
  { ar: 'كيف تصل إلى العميل، وبأي صيغة؟', en: 'How does it reach the client, and in what format?' },
  { ar: 'ما الذي لم يذكره المصدر؟', en: 'What does the source leave out?' },
]

function Reading() {
  const { t } = useApp()
  return (
    <section className="block">
      <h2>{t('ستة أسئلة تستخرج المسار من أي منشور', 'Six questions that pull a workflow out of any post')}</h2>
      <ol className="steps narrow">{questions.map((q) => <li key={q.en}>{t(q)}</li>)}</ol>
    </section>
  )
}

interface Note { id: number; firm: string; link: string; text: string }

function Notebook() {
  const { t } = useApp()
  const [notes, setNotes] = useState<Note[]>(() => store.get<Note[]>('workflows', []))
  const [d, setD] = useState({ firm: '', link: '', text: '' })
  const [copied, setCopied] = useState('')
  const save = (next: Note[]) => {
    setNotes(next)
    store.set('workflows', next)
  }
  const web = /^https?:\/\//i
  const copy = async () => {
    const all = notes.map((n) => [n.firm, n.link, n.text].filter(Boolean).join('\n')).join('\n\n')
    try {
      await navigator.clipboard.writeText(all)
      setCopied(t('نُسخت الملاحظات.', 'Notes copied.'))
    } catch {
      setCopied(t('تعذر النسخ. حدد النص وانسخه يدويًا.', 'Copy failed. Select the text and copy it by hand.'))
    }
  }
  return (
    <section className="block">
      <h2>{t('دفتر المسارات', 'Workflow notebook')}</h2>
      <p className="sub">{t('سجّل ما تجده بكلماتك. يُحفظ على هذا المتصفح فقط، فانسخه دوريًا.', 'Record what you find in your own words. It is kept in this browser only, so copy it out now and then.')}</p>
      <form className="form note-form" onSubmit={(e) => {
        e.preventDefault()
        if (!d.firm.trim() || !d.text.trim()) return
        save([{ id: Date.now(), firm: d.firm.trim(), link: web.test(d.link.trim()) ? d.link.trim() : '', text: d.text.trim() }, ...notes])
        setD({ firm: '', link: '', text: '' })
      }}>
        <div className="pickers">
          <label className="field"><span>{t('الشركة', 'Firm')}</span><input required value={d.firm} onChange={(e) => setD({ ...d, firm: e.target.value })} /></label>
          <label className="field"><span>{t('رابط المصدر (اختياري)', 'Source link (optional)')}</span><input type="url" dir="ltr" placeholder="https://" value={d.link} onChange={(e) => setD({ ...d, link: e.target.value })} /></label>
        </div>
        <label className="field wide"><span>{t('خطوات المسار', 'Workflow steps')}</span><textarea required rows={4} className="prose" value={d.text} onChange={(e) => setD({ ...d, text: e.target.value })} /></label>
        <button className="btn">{t('أضف إلى الدفتر', 'Add to notebook')}</button>
      </form>
      {notes.length > 0 && (
        <>
          <ul className="notes-list">
            {notes.map((n) => (
              <li key={n.id}>
                <div><b dir="auto">{n.firm}</b>{n.link && web.test(n.link) && <> · <a href={n.link} target="_blank" rel="noreferrer">{t('المصدر', 'Source')}</a></>}<p dir="auto">{n.text}</p></div>
                <button className="btn quiet" onClick={() => save(notes.filter((x) => x.id !== n.id))}>{t('احذف', 'Delete')}</button>
              </li>
            ))}
          </ul>
          <button className="btn quiet" onClick={copy}>{t('انسخ كل الملاحظات', 'Copy all notes')}</button> <span aria-live="polite">{copied}</span>
        </>
      )}
    </section>
  )
}

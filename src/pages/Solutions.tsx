import { useMemo, useState } from 'react'
import { Chain, MarkBar, ProblemSearch, SolutionCard, VideoRow } from '../components/bits'
import { depth } from '../content/depth'
import { solutions, teams, type Team } from '../content/solutions'
import { store, useApp } from '../lib/app'
import { levels, pick } from '../lib/data'
import { match } from '../lib/match'

export function Solutions() {
  const { t, num } = useApp()
  const [q, setQ] = useState(() => store.get('query', ''))
  const [team, setTeam] = useState<Team | 'all'>('all')
  const change = (v: string) => {
    setQ(v)
    store.set('query', v)
  }
  const results = useMemo(() => (q.trim() ? match(q) : solutions.map((solution) => ({ solution, words: undefined }))), [q])
  const shown = results.filter((r) => team === 'all' || r.solution.team === team)

  return (
    <>
      <h1>{t('ما الذي يعطّل عملك؟', 'What is slowing you down?')}</h1>
      <p className="lead">{t('اكتب المشكلة بكلماتك أو اختر الفريق. النتائج مرتبة حسب تطابق الكلمات.', 'Write the problem in your own words or pick a team. Results are ranked by word match.')}</p>
      <ProblemSearch value={q} onChange={change} />
      <div className="chips" role="group" aria-label={t('الفريق', 'Team')}>
        <button aria-pressed={team === 'all'} onClick={() => setTeam('all')}>{t('كل الفرق', 'All teams')}</button>
        {(Object.keys(teams) as Team[]).map((id) => (
          <button key={id} aria-pressed={team === id} onClick={() => setTeam(id)}>{t(teams[id])}</button>
        ))}
      </div>
      <p className="count" aria-live="polite">{t(`عدد النتائج: ${num(shown.length)}`, `Results: ${num(shown.length)}`)}</p>
      {shown.length ? (
        <div className="cards">
          {shown.map(({ solution, words }) => <SolutionCard key={solution.id} s={solution} words={words} />)}
        </div>
      ) : (
        <div className="empty">
          <p>{t('لا يوجد حل مطابق. جرّب كلمة أبسط مثل «طباعة» أو «ميدان»، أو اعرض كل الحلول.', 'No matching solution. Try a simpler word such as “print” or “field”, or show everything.')}</p>
          <button className="btn" onClick={() => { change(''); setTeam('all') }}>{t('اعرض كل الحلول', 'Show all solutions')}</button>
        </div>
      )}
    </>
  )
}

export function SolutionPage({ id }: { id: string }) {
  const { t } = useApp()
  const s = solutions.find((x) => x.id === id)
  if (!s) return <div className="empty"><p>{t('هذا الحل غير موجود.', 'This solution does not exist.')}</p><a className="btn" href="#solutions">{t('كل الحلول', 'All solutions')}</a></div>
  return (
    <article className="solution">
      <p className="crumb"><a href="#solutions">{t('الحلول', 'Solutions')}</a> / {t(teams[s.team])} / {t(levels[s.level])}</p>
      <h1>{t(s.title)}</h1>
      <p className="lead">{t(s.summary)}</p>
      <Chain tools={s.tools} />
      <MarkBar k={`s:${s.id}`} todo={t('طبّقت هذا الحل', 'I applied this solution')} />
      <div className="split">
        <div>
          <h2>{t('خطوات التنفيذ', 'Steps')}</h2>
          <ol className="steps">{s.steps.map((x) => <li key={x.en}>{t(x)}</li>)}</ol>
          <h3>{t('كيف تتأكد أنه نجح', 'How to know it worked')}</h3>
          <p>{t(s.check)}</p>
          <h3>{t('انتبه', 'Watch out')}</h3>
          <p className="warn">{t(s.caution)}</p>
          <h3>{t('لا تبدأ به إذا', 'Do not start this if')}</h3>
          <p>{t(depth[s.id].avoid)}</p>
          <h3>{t('ما تحتاجه قبل البدء', 'What you need first')}</h3>
          <p>{t(depth[s.id].need)}</p>
          <h3>{t('ما يغفله كثيرون', 'What many teams miss')}</h3>
          <p className="insight">{t(depth[s.id].insight)}</p>
          <a className="btn" href={`#roi--${s.id}`}>{t('احسب العائد وحمّل الخطة', 'Work out the return and get the plan')}</a>
        </div>
        <div>
          <h2>{t('شروحات لهذا الحل', 'Tutorials for this')}</h2>
          {pick(s.videos).map((v) => <VideoRow key={v.id} video={v} />)}
        </div>
      </div>
    </article>
  )
}

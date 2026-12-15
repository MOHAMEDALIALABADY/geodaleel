import { useEffect } from 'react'
import { Player } from './components/Player'
import { useApp, useRoute } from './lib/app'
import { index } from './lib/data'
import { Ai } from './pages/Ai'
import { Analysis } from './pages/Analysis'
import { Expert } from './pages/Expert'
import { Firms } from './pages/Firms'
import { Home } from './pages/Home'
import { KnowledgeMap } from './pages/KnowledgeMap'
import { Paths } from './pages/Paths'
import { Roi } from './pages/Roi'
import { SolutionPage, Solutions } from './pages/Solutions'
import { Topics } from './pages/Topics'
import { Videos } from './pages/Videos'
import { World } from './pages/World'
import { site } from './site'

const nav = [
  ['home', 'الرئيسية', 'Home'],
  ['solutions', 'الحلول', 'Solutions'],
  ['expert', 'ركن الخبير', 'Expert corner'],
  ['ai', 'الذكاء الاصطناعي', 'AI'],
  ['firms', 'الشركات', 'Firms'],
  ['topics', 'المواضيع', 'Topics'],
  ['world', 'Esri حول العالم', 'Esri worldwide'],
  ['roi', 'حاسبة العائد', 'ROI calculator'],
  ['paths', 'مسارات التعلّم', 'Learning paths'],
  ['videos', 'الفيديوهات', 'Videos'],
  ['map', 'خريطة المعرفة', 'Knowledge map'],
  ['analysis', 'تحليل المحتوى', 'Content analysis'],
] as const

export function App() {
  const { t, lang, setLang, num } = useApp()
  const [page, arg] = useRoute()
  const current = nav.find(([id]) => id === page) ?? nav[0]

  useEffect(() => {
    document.title = `${t(current[1], current[2])} | ${t(site.name)}`
    document.querySelector('.nav [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [current, t])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        {t('تخطَّ إلى المحتوى', 'Skip to content')}
      </a>
      <header className="top">
        <a className="brand" href="#home">
          <img src="./favicon.svg" alt="" width="30" height="30" />
          {t(site.name)}
        </a>
        <nav className="nav" aria-label={t('الأقسام', 'Sections')}>
          {nav.map(([id, ar, en]) => (
            <a key={id} href={`#${id}`} aria-current={current[0] === id ? 'page' : undefined}>
              {t(ar, en)}
            </a>
          ))}
        </nav>
        <button className="lang" lang={lang === 'ar' ? 'en' : 'ar'} onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
      </header>
      <main id="main" tabIndex={-1}>
        {page === 'solutions' ? arg ? <SolutionPage key={arg} id={arg} /> : <Solutions />
          : page === 'expert' ? <Expert id={arg} />
          : page === 'ai' ? <Ai />
          : page === 'firms' ? <Firms key={arg} id={arg} />
          : page === 'topics' ? <Topics key={arg} id={arg} />
          : page === 'world' ? <World key={arg} id={arg} />
          : page === 'roi' ? <Roi key={arg} id={arg} />
          : page === 'paths' ? <Paths />
          : page === 'videos' ? <Videos />
          : page === 'map' ? <KnowledgeMap key={arg} id={arg} />
          : page === 'analysis' ? <Analysis />
          : <Home />}
      </main>
      <footer className="foot">
        <p>
          {t(
            `${site.name.ar} أداة مستقلة غير تابعة لـ Esri أو YouTube. الخطوات إرشادية، والفيديوهات ملك لأصحاب قنواتها.`,
            `${site.name.en} is independent and not affiliated with Esri or YouTube. Steps are guidance, and videos belong to their channels.`,
          )}
        </p>
        <p>
          {t(`إعداد ${site.author.ar}`, `By ${site.author.en}`)} · {t('آخر تحديث للفهرس', 'Index updated')}{' '}
          <bdi>{index.fetchedAt}</bdi> · {num(index.videos.length)} {t('فيديو', 'videos')}
        </p>
      </footer>
      <Player />
    </>
  )
}

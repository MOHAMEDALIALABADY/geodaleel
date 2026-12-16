import { useEffect, useRef, useState } from 'react'
import { MarkBar } from './bits'
import { sandboxed, useApp } from '../lib/app'
import { byId, clock, entityById, levels } from '../lib/data'

export function Player() {
  const { playing, close, t, num } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState(0)
  const video = playing && byId.get(playing.id)

  useEffect(() => {
    const d = ref.current!
    if (playing) {
      setAt(playing.at)
      if (!d.open) d.showModal()
    } else if (d.open) d.close()
  }, [playing])

  return (
    <dialog
      ref={ref}
      className="player"
      onClose={close}
      onClick={(e) => e.target === ref.current && close()}
      aria-label={video?.title}
    >
      {video && (
        <div className="player-in">
          <div className="player-head">
            <h2 dir="auto">{video.title}</h2>
            <button className="btn quiet" onClick={close}>{t('إغلاق', 'Close')}</button>
          </div>
          {sandboxed ? (
            <a className="btn" href={`https://www.youtube.com/watch?v=${video.id}&t=${at}s`} target="_blank" rel="noreferrer">
              {t(`شاهد على يوتيوب من ${clock(at)}`, `Watch on YouTube from ${clock(at)}`)}
            </a>
          ) : (
          <iframe
            key={`${video.id}-${at}`}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?start=${at}&rel=0`}
            title={video.title}
            allow="encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          )}
          <p className="meta">
            <bdi>{video.channel}</bdi> · {t(levels[video.level])} · <bdi>{clock(video.seconds)}</bdi> ·{' '}
            {num(video.views)} {t('مشاهدة', 'views')} ·{' '}
            <a href={`https://www.youtube.com/watch?v=${video.id}&t=${at}s`} target="_blank" rel="noreferrer">
              {t('افتح في يوتيوب', 'Open on YouTube')}
            </a>
          </p>
          <MarkBar k={`v:${video.id}`} todo={t('أنهيت هذا الفيديو', 'I finished this video')} />
          <ul className="tags">
            {Object.keys(video.tags).map((id) => (
              <li key={id}>
                <a href={`#map--${id}`} onClick={close}>{t(entityById.get(id)!)}</a>
              </li>
            ))}
          </ul>
          {video.chapters.length > 0 && (
            <ol className="chapters">
              {video.chapters.map(([s, title]) => (
                <li key={`${s}${title}`}>
                  <button onClick={() => setAt(s)} aria-current={s === at ? 'true' : undefined}>
                    <bdi className="clock">{clock(s)}</bdi>
                    <span dir="auto">{title}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </dialog>
  )
}

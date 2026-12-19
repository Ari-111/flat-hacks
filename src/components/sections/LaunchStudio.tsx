"use client";

import { useState } from "react";
import { launchFilm, socialReels } from "@/content/home";

const posterHref = "https://www.instagram.com/flathack.space/p/DgvALlFM9aX/";
const channelHref = "https://www.youtube.com/@FlatHacks605";

function embedSrc(id: string) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
}

function thumbnail(id: string) {
  return `/assets/reels/${id}.jpg`;
}

export function LaunchStudio() {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <section className="launch-studio section" id="film" aria-labelledby="film-title">
      <div className="launch-studio__intro">
        <p className="section-kicker">LAUNCH STUDIO</p>
        <h2 id="film-title">Watch the launch.</h2>
        <p>The film, the poster, and the reels going out while applications are open. January 9–10, one flat in Noida, first to $100.</p>
        <p className="launch-studio__links">
          <a href={channelHref} target="_blank" rel="noopener noreferrer">YouTube channel ↗</a>
          <a href="https://www.instagram.com/flathack.space/" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
        </p>
      </div>
      <div className="launch-studio__stage">
        <a className="launch-poster" href={posterHref} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/flat-hack-social-poster.jpg" alt="Flat Hack poster: 36 hours, 6 teams, one flat. January 9–10, 2027, Noida." width={1080} height={1080} />
        </a>
        <div className="launch-feature">
          <div className={playing === launchFilm.id ? "launch-frame is-playing" : "launch-frame"}>
            {playing === launchFilm.id ? (
              <iframe
                src={embedSrc(launchFilm.id)}
                title={launchFilm.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <button type="button" aria-label={`Play ${launchFilm.title}`} onClick={() => setPlaying(launchFilm.id)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/launch-film-poster.jpg?v=2" alt="" width={1080} height={1920} />
                <span className="play-mark" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="launch-caption">{launchFilm.title}</p>
        </div>
      </div>
      <p className="section-kicker launch-studio__rail-label">Reels</p>
      <div className="reel-rail" aria-label="Flat Hack reels">
        {socialReels.map((reel) => (
          <article key={reel.id} className="reel-card">
            <div className="reel-frame">
              {playing === reel.id ? (
                <iframe
                  src={embedSrc(reel.id)}
                  title={reel.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <button type="button" aria-label={`Play ${reel.title}`} onClick={() => setPlaying(reel.id)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumbnail(reel.id)} alt="" width={1080} height={1920} />
                  <span className="play-mark" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="launch-caption">{reel.title}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

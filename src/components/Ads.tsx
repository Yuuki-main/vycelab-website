"use client";

import { useEffect, useRef, useState } from "react";
import { ads } from "@/lib/ads";

const pill = "rounded-full bg-graphite/75 px-3.5 py-2 text-sm font-medium text-white hover:bg-graphite";

/**
 * Sample ads. They play one after another while on screen, silent until asked:
 * several videos at once make browsers halve the frame rate of the whole page.
 * Swipes sideways on phones, three across from tablets up.
 */
export function Ads() {
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [seen, setSeen] = useState<number[]>([]);
  const [chosen, setChosen] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [sound, setSound] = useState(false);

  const active = seen.includes(chosen) ? chosen : (seen[0] ?? -1);
  const playing = stopped ? -1 : active;

  useEffect(() => {
    const els = videos.current;
    const inView = new Set<number>();
    const watch = new IntersectionObserver(
      (entries) => {
        // Respect "reduce motion": nothing plays until the visitor presses Play.
        if (matchMedia("(prefers-reduced-motion: reduce)").matches && !inView.size) setStopped(true);
        for (const e of entries) {
          const i = els.indexOf(e.target as HTMLVideoElement);
          if (e.isIntersecting) inView.add(i);
          else inView.delete(i);
        }
        setSeen([...inView].sort());
      },
      { threshold: 0.5 },
    );
    els.forEach((el) => el && watch.observe(el));
    return () => {
      watch.disconnect();
      els.forEach((el) => el?.pause());
    };
  }, []);

  useEffect(() => {
    videos.current.forEach((el, i) => {
      if (!el) return;
      if (i === playing) el.play().catch(() => {});
      else el.pause();
    });
  }, [playing]);

  const next = () => {
    const to = seen[(seen.indexOf(active) + 1) % seen.length] ?? active;
    if (to === active) videos.current[active]?.play().catch(() => {});
    else setChosen(to);
  };

  return (
    <>
      <h2 className="wide text-[clamp(2rem,3.8vw,3.3rem)] leading-none font-semibold">AI ads</h2>
      <p className="mt-4 text-lg opacity-75">Samples we made with AI, not brand campaigns.</p>
      <ul className="mt-10 -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:max-w-[62rem] md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0">
        {ads.map((ad, i) => {
          const on = i === playing;
          const loud = on && sound;
          return (
            <li key={ad.src} className="w-[66vw] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none">
              <figure>
                <div className="relative overflow-hidden rounded-lg bg-graphite">
                  <video
                    ref={(el) => {
                      videos.current[i] = el;
                    }}
                    src={ad.src}
                    poster={ad.poster}
                    width={480}
                    height={848}
                    muted={!loud}
                    playsInline
                    preload="none"
                    aria-label={`${ad.name} sample ad`}
                    onEnded={next}
                    className="block h-auto w-full"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <button
                      type="button"
                      className={pill}
                      aria-label={`${on ? "Pause" : "Play"} the ${ad.name} ad`}
                      onClick={() => {
                        setChosen(i);
                        setStopped(on);
                      }}
                    >
                      {on ? "Pause" : "Play"}
                    </button>
                    {on && (
                      <button type="button" className={pill} aria-label={`Turn sound ${sound ? "off" : "on"}`} onClick={() => setSound(!sound)}>
                        {sound ? "Sound off" : "Sound on"}
                      </button>
                    )}
                  </div>
                </div>
                <figcaption className="mt-4">
                  <span className="block font-semibold">{ad.name}</span>
                  <span className="block opacity-75">{ad.kind}</span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </>
  );
}

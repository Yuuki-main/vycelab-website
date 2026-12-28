"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { projects } from "@/lib/projects";

/** Time between automatic changes, and the longer wait after a visitor moves the wall. */
const EVERY = 2000;
const AFTER_TOUCH = 4000;

const count = projects.length;
const mod = (n: number) => ((n % count) + count) % count;
/** How many panels away from the middle, the short way round. */
const offset = (i: number, at: number) => mod(i - at + count / 2) - count / 2;

const arrow = "grid size-12 shrink-0 place-items-center rounded-full border border-current/45 hover:bg-white hover:text-ink";

/**
 * Homepage projects on the inside of a curved wall (see .wall in globals.css).
 * It moves on by itself every 2 seconds while on screen. Drag, swipe, arrow buttons or Tab turn it too. It never ends: panels wrap round out of sight.
 */
export function WorkGallery() {
  const wall = useRef<HTMLDivElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});
  const step = useRef<(by: number) => void>(() => {});
  const setAuto = useRef<(on: boolean) => void>(() => {});
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(0);
  const [dragged, setDragged] = useState(false);

  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    const panels = [...el.querySelectorAll<HTMLElement>("[data-panel]")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = 0;
    let target = 0;
    let raf = 0;
    let last = 0;
    let pull = 7; // how firmly the wall follows its target
    let drag: { id: number; x: number; from: number; moved: boolean; lastX: number; lastT: number; speed: number } | null = null;
    let swallow = false;
    let timer = 0;
    let auto = !calm;
    let inView = false;
    let arrived = false;

    /* Next automatic change. Waits while pressed, off screen, in a hidden tab or under keyboard focus. */
    const plan = (wait: number) => {
      clearTimeout(timer);
      if (!auto || !inView || drag || document.hidden || el.querySelector("[data-panel]:focus-visible")) return;
      timer = window.setTimeout(() => {
        pull = 5;
        target = Math.round(target) + 1;
        run();
        plan(EVERY);
      }, wait);
    };

    const draw = () => {
      panels.forEach((p, i) => p.style.setProperty("--o", offset(i, at).toFixed(4)));
      setActive(mod(Math.round(at)));
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      at += (target - at) * (calm ? 1 : 1 - Math.exp(-dt * (drag ? 22 : pull)));
      if (Math.abs(target - at) < 0.0005) at = target;
      draw();
      raf = at === target && !drag ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const move = (to: number) => {
      pull = 7;
      target = to;
      run();
      plan(AFTER_TOUCH);
    };
    step.current = (by) => move(Math.round(target) + by);
    setAuto.current = (on) => {
      auto = on;
      plan(EVERY);
    };
    goTo.current = (i) => move(Math.round(target) + offset(i, Math.round(target)));

    const down = (e: PointerEvent) => {
      swallow = false;
      if (e.button || !e.isPrimary) return;
      drag = { id: e.pointerId, x: e.clientX, from: at, moved: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0 };
      clearTimeout(timer);
    };
    const drive = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved) {
        if (Math.abs(e.clientX - drag.x) < 6) return;
        drag.moved = true;
        drag.x = e.clientX;
        drag.from = at;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "";
        setDragged(true);
      }
      const width = panels[0].offsetWidth;
      const dt = Math.max(1, e.timeStamp - drag.lastT) / 1000;
      drag.speed = drag.speed * 0.6 + ((drag.lastX - e.clientX) / width / dt) * 0.4;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
      target = drag.from + (drag.x - e.clientX) / width;
      run();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, speed, lastT } = drag;
      drag = null;
      delete el.dataset.dragging;
      plan(AFTER_TOUCH);
      if (!moved) return;
      swallow = true;
      const throwBy = e.timeStamp - lastT > 80 ? 0 : Math.max(-1.4, Math.min(1.4, speed * 0.22));
      move(Math.round(target + throwBy));
    };
    const click = (e: MouseEvent) => {
      const panel = (e.target as HTMLElement).closest<HTMLElement>("[data-panel]");
      if (swallow) {
        e.preventDefault();
        swallow = false;
      } else if (panel && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        // A panel at the side turns to the middle first. The middle one opens the website.
        const i = panels.indexOf(panel);
        if (Math.abs(offset(i, target)) > 0.5) {
          e.preventDefault();
          goTo.current(i);
        }
      }
    };
    const focus = (e: FocusEvent) => {
      const panel = e.target as HTMLElement;
      if (panel.matches("[data-panel]:focus-visible")) goTo.current(panels.indexOf(panel));
    };

    const resume = () => plan(EVERY);

    // Swing into place the first time it comes into view.
    const seen = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        plan(arrived ? EVERY : AFTER_TOUCH);
        if (!inView || arrived) return;
        arrived = true;
        if (calm || drag || target) return;
        at = -1.5;
        pull = 2.6;
        run();
      },
      { threshold: 0.15 },
    );
    seen.observe(el);

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drive);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click);
    el.addEventListener("focusin", focus);
    el.addEventListener("focusout", resume);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      seen.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drive);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click);
      el.removeEventListener("focusin", focus);
      el.removeEventListener("focusout", resume);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  const project = projects[active];

  return (
    <div role="group" aria-label="Selected work gallery">
      <div ref={wall} className="wall">
        <ul>
          {projects.map((p, i) => (
            <li key={p.name}>
              <a
                data-panel
                href={p.url}
                target="_blank"
                rel="noopener"
                draggable={false}
                aria-label={`${p.name}, ${p.kind}`}
                style={{ "--o": offset(i, 0) } as CSSProperties}
              >
                <Image src={p.image} alt={`${p.name} website`} sizes="(min-width: 1024px) 56vw, 90vw" placeholder="blur" draggable={false} className="size-full object-cover object-top" />
              </a>
            </li>
          ))}
        </ul>
        <span aria-hidden="true" className={`wall-hint transition-opacity duration-500 ${dragged ? "opacity-0" : ""}`}>Drag</span>
      </div>

      <div className="mx-auto mt-8 flex max-w-[34rem] items-center justify-between gap-4 px-5 text-center">
        <button type="button" className={arrow} aria-label="Previous project" onClick={() => step.current(-1)}>
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" /></svg>
        </button>
        <p data-caption aria-live={paused ? "polite" : "off"}>
          <span className="block text-xl font-semibold">{project.name}</span>
          <span className="block text-(--soft)">{project.kind}</span>
        </p>
        <button type="button" className={arrow} aria-label="Next project" onClick={() => step.current(1)}>
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m7.5 4 6 6-6 6" /></svg>
        </button>
      </div>
      <button
        type="button"
        className="mt-3 px-3 py-1.5 text-sm text-(--soft) underline-offset-4 hover:underline motion-reduce:hidden"
        onClick={() => {
          setAuto.current(paused);
          setPaused(!paused);
        }}
      >
        {paused ? "Play slideshow" : "Pause slideshow"}
      </button>
    </div>
  );
}

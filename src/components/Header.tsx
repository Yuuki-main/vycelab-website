"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef } from "react";
import { pages } from "@/lib/site";
import { Logo } from "./Logo";

/** The page colour behind it: "light" text on graphite, "dark" on white, "blue" for black text on blue. */
export function Header({ text = "light" }: { text?: "light" | "dark" | "blue" }) {
  const path = usePathname();
  const menuId = useId();
  const menu = useRef<HTMLDivElement>(null);
  const close = () => menu.current?.hidePopover();
  const light = text === "light";
  const button = text !== "dark" ? "bg-white text-ink hover:bg-[#dceffe]" : "bg-blue text-ink hover:bg-[#53aef8]";

  return (
    <header className={`absolute inset-x-0 top-0 z-40 ${light ? "text-paper" : "text-ink [--focus:var(--color-ink)]"}`}>
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Vyce Lab home">
          <Logo className="h-9 w-auto sm:h-11" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-3 text-[15px] font-medium md:gap-7">
          {pages.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              aria-current={path === p.href ? "page" : undefined}
              className="hidden py-2 decoration-2 underline-offset-[7px] hover:underline aria-[current=page]:underline md:block"
            >
              {p.label}
            </Link>
          ))}
          <Link href="/contact" className={`hidden rounded-full px-5 py-2.5 min-[380px]:block ${button}`}>
            Start a project
          </Link>
          <button type="button" popoverTarget={menuId} aria-label="Open menu" className="grid size-11 place-items-center rounded-full border border-current/35 md:hidden">
            <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 6.5h16M2 13.5h16" />
            </svg>
          </button>
        </nav>
      </div>

      <div ref={menu} id={menuId} popover="auto" className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-graphite p-5 text-paper [--focus:var(--color-sky)]">
        <div className="flex items-center justify-between py-1">
          <Logo className="h-9 w-auto" />
          <button type="button" onClick={close} aria-label="Close menu" className="grid size-11 place-items-center rounded-full border border-white/35">
            <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" />
            </svg>
          </button>
        </div>
        <nav aria-label="Menu" className="mt-12 grid">
          {[{ href: "/", label: "Home" }, ...pages, { href: "/contact", label: "Start a project" }].map((p) => (
            <Link key={p.href} href={p.href} onClick={close} aria-current={path === p.href ? "page" : undefined} className="wide border-b border-white/15 py-4 text-3xl font-semibold aria-[current=page]:text-sky">
              {p.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

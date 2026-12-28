import type { ReactNode } from "react";

export const shell = "relative z-20 mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12";

/* Section colour, the paint colour that shows on top of it, and matching text tones. */
export const looks = {
  graphite: { bg: "bg-graphite", paint: "#2798f5", text: "text-paper", soft: "text-mist", rule: "border-white/20", number: "text-paper" },
  blue: { bg: "bg-blue", paint: "#0e1216", text: "text-ink [--focus:var(--color-ink)]", soft: "text-[#16222e]", rule: "border-ink/35", number: "text-ink" },
  paper: { bg: "bg-paper", paint: "#a6d4fc", text: "text-ink", soft: "text-[#46505a]", rule: "border-ink/20", number: "text-deep" },
} as const;

export type Look = keyof typeof looks;

type SectionProps = {
  look: Look;
  id?: string;
  scroll?: "through" | "pin";
  className?: string;
  children: ReactNode;
};

/** Stacking: colour (0), paint (10), text (20), 3D (30), header (40). */
export function Section({ look, id, scroll, className = "", children }: SectionProps) {
  const l = looks[look];
  return (
    <section id={id} data-paint={l.paint} data-scroll={scroll} className={`relative ${l.text} ${className}`}>
      <div className={`absolute inset-0 z-0 ${l.bg}`} />
      {children}
    </section>
  );
}

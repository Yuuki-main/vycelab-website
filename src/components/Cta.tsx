import Link from "next/link";
import { type Look, looks, Section, shell } from "./Section";

/** Closing call to action for the inner pages. */
export function Cta({ look = "blue", title, text }: { look?: Look; title: string; text: string }) {
  return (
    <Section look={look} className="py-24 lg:py-36">
      <div className={shell}>
        <h2 className="wide max-w-[14ch] text-[clamp(2.5rem,6vw,5.4rem)] leading-none font-semibold">{title}</h2>
        <p className={`mt-6 max-w-[42ch] text-lg ${looks[look].soft}`}>{text}</p>
        <Link
          href="/contact"
          className={`mt-9 inline-block rounded-full px-6 py-3.5 text-[15px] font-medium ${look === "paper" ? "bg-blue text-white hover:bg-[#1731d6]" : "bg-white text-ink hover:bg-[#dfe5ff]"}`}
        >
          Start a project
        </Link>
      </div>
    </Section>
  );
}

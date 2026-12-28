import Image from "next/image";
import { Cta } from "@/components/Cta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Section, shell } from "@/components/Section";
import { breadcrumb, pageMeta } from "@/lib/seo";
import { team } from "@/lib/site";

const path = "/about";

export const metadata = pageMeta({
  path,
  title: "About Us: The Team Behind the Work",
  description: "Meet Vyce Lab, a small team that designs websites, makes ads and builds the CRMs and automation behind growing businesses.",
});

const steps = [
  { name: "Talk", text: "You explain the problem. We ask questions until we understand it." },
  { name: "Plan", text: "You get a clear list of what we will build, before we build it." },
  { name: "Build", text: "You see working versions along the way, not one big reveal." },
  { name: "Launch", text: "We put it live, show your team how it works and fix what comes up." },
];

export default function About() {
  return (
    <>
      <JsonLd data={breadcrumb("About", path)} />
      <Header text="blue" />
      <main className="overflow-x-clip">
        <Section look="blue" className="pt-40 pb-24 lg:pt-52 lg:pb-36">
          <div className={shell}>
            <h1 className="wide max-w-[14ch] text-[clamp(2.7rem,7.6vw,7.2rem)] leading-[0.96] font-semibold">Small team. The whole job.</h1>
            <p className="mt-8 max-w-[48ch] text-xl leading-relaxed text-[#16222e]">
              Most businesses hire one company for the website, another for ads and a third for software. We do all three, so the parts fit together.
            </p>
          </div>
        </Section>

        <Section look="paper" className="py-20 lg:py-32">
          <div className={shell}>
            <h2 className="wide text-[clamp(2.3rem,5vw,4.6rem)] leading-none font-semibold">Meet the team</h2>
            <ul className="mt-12 flex flex-wrap justify-center gap-4 sm:gap-6 lg:mt-16">
              {team.map((m) => (
                <li key={m.name} className="w-[calc(50%-0.5rem)] overflow-hidden rounded-xl bg-white shadow-[0_18px_40px_-28px_rgba(14,18,22,.5)] sm:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)]">
                  <div className="relative aspect-[4/5] bg-[#d9edfe]">
                    {m.photo ? (
                      <Image src={m.photo} alt={m.name} fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw" className="object-cover" />
                    ) : (
                      <svg viewBox="0 0 80 100" className="absolute inset-0 h-full w-full" role="img" aria-label="Photo coming soon">
                        <circle cx="40" cy="42" r="15" fill="#a6d4fc" />
                        <path d="M10 100c0-20 13-33 30-33s30 13 30 33z" fill="#a6d4fc" />
                      </svg>
                    )}
                  </div>
                  <h3 className="px-4 py-4 text-[17px] leading-tight font-semibold sm:px-5 sm:py-5 sm:text-xl">{m.name}</h3>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section look="graphite" className="py-20 lg:py-32">
          <div className={shell}>
            <h2 className="wide text-[clamp(2.3rem,5vw,4.6rem)] leading-none font-semibold">How we work</h2>
            <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
              {steps.map((s) => (
                <li key={s.name} className="border-t-2 border-sky pt-5">
                  <h3 className="wide text-2xl font-semibold">{s.name}</h3>
                  <p className="mt-3 max-w-[32ch] text-lg leading-relaxed text-mist">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Section>

        <Cta look="paper" title="Come and say hello." text="Tell us about your business and what you want to change." />
      </main>
      <Footer />
    </>
  );
}

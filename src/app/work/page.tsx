import Image from "next/image";
import { Ads } from "@/components/Ads";
import { Cta } from "@/components/Cta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Section, shell } from "@/components/Section";
import { breadcrumb, pageMeta } from "@/lib/seo";
import { projects } from "@/lib/projects";

const path = "/work";

export const metadata = pageMeta({
  path,
  title: "Our Work: Shopify Stores, Web Apps & CRM",
  description: "Shopify stores, web apps, CRM systems and sample AI ads by Vyce Lab, with links to the live sites.",
});

export default function Work() {
  return (
    <>
      <JsonLd data={breadcrumb("Work", path)} />
      <Header text="dark" />
      <main className="overflow-x-clip">
        <Section look="paper" className="pt-40 pb-24 lg:pt-52 lg:pb-32">
          <div className={shell}>
            <h1 className="wide text-[clamp(3rem,9.5vw,9rem)] leading-[0.92] font-semibold">Selected work</h1>
            <p className="mt-7 max-w-[44ch] text-lg leading-relaxed text-[#46505a]">Stores, web apps and systems. Open any of them to see the live site.</p>
            <ul className="mt-16 grid gap-20 lg:mt-24 lg:gap-28">
              {projects.map((p, i) => (
                <li key={p.name} className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-12">
                  <a href={p.url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true" className={`block overflow-hidden rounded-lg border border-ink/10 bg-white lg:col-span-8 ${i % 2 ? "lg:order-2" : ""}`}>
                    <Image src={p.image} alt="" sizes="(min-width: 1024px) 66vw, 100vw" placeholder="blur" className="h-auto w-full transition-transform duration-700 hover:scale-[1.02] motion-reduce:transition-none" />
                  </a>
                  <div className="lg:col-span-4">
                    <h2 className="wide text-[clamp(1.9rem,3vw,2.8rem)] leading-tight font-semibold">{p.name}</h2>
                    <p className="mt-2 text-lg text-[#46505a]">{p.kind}</p>
                    <p className="mt-5 border-t border-ink/20 pt-5 text-[#46505a]">{p.text}</p>
                    <a href={p.url} target="_blank" rel="noopener" className="mt-4 inline-block py-2 font-medium underline decoration-ink/40 underline-offset-[6px] hover:decoration-ink">
                      Visit {p.name}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <div id="ads" className="mt-24 lg:mt-36"><Ads /></div>
          </div>
        </Section>
        <Cta title="Yours could be next." text="Tell us what you want to build, fix or automate." />
      </main>
      <Footer />
    </>
  );
}

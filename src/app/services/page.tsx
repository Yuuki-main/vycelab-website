import { Cta } from "@/components/Cta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { looks, Section, shell } from "@/components/Section";
import { Stage } from "@/components/Stage";
import { breadcrumb, pageMeta } from "@/lib/seo";
import { groups, site } from "@/lib/site";

const path = "/services";

export const metadata = pageMeta({
  path,
  title: "Web Design, Shopify, CRM & AI Automation Services",
  description: "Business websites, Shopify stores, 3D sites, AI ads, Klaviyo email, SEO and GEO, CRM systems and AI agents, all from one team at Vyce Lab.",
});

const schema = groups.flatMap((g) =>
  g.services.map((s) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.detail,
    category: g.name,
    provider: { "@type": "ProfessionalService", name: site.name, url: site.url },
  })),
);

const groupLooks = ["blue", "paper", "graphite"] as const;

export default function Services() {
  return (
    <>
      <JsonLd data={[breadcrumb("Services", path), ...schema]} />
      <Stage />
      <Header />
      <main className="overflow-x-clip">
        <Section look="graphite" className="pt-40 pb-20 lg:pt-52 lg:pb-28">
          <div className={shell}>
            <h1 className="wide max-w-[15ch] text-[clamp(2.6rem,7vw,6.6rem)] leading-[0.98] font-semibold">From first click to final invoice.</h1>
            <p className="mt-7 max-w-[46ch] text-lg leading-relaxed text-[#d3dae2]">
              Pick one service or join a few together. The same team builds the site, brings people to it and automates the work behind it.
            </p>
            <nav aria-label="Service groups" className="mt-10 flex flex-wrap gap-3 font-medium">
              {groups.map((g) => (
                <a key={g.id} href={`#${g.id}`} className="rounded-full border border-white/35 px-6 py-3 hover:bg-white hover:text-ink">{g.name}</a>
              ))}
            </nav>
          </div>
        </Section>

        {groups.map((g, i) => {
          const l = looks[groupLooks[i]];
          return (
            <Section key={g.id} id={g.id} look={groupLooks[i]} className="py-20 lg:py-28">
              <div className={shell}>
                <div className="grid items-center gap-6 md:grid-cols-[1.15fr_1fr] md:gap-10">
                  <div>
                    <h2 className="wide text-[clamp(3.2rem,7.4vw,6.8rem)] leading-[0.92] font-semibold">{g.name}</h2>
                    <p className={`mt-6 max-w-[32ch] text-xl leading-relaxed ${l.soft}`}>{g.line}</p>
                  </div>
                  <div data-object={g.id} aria-hidden="true" className="h-[300px] w-full lg:h-[460px]" />
                </div>
                <ul className={`mt-10 border-t lg:mt-14 ${l.rule}`}>
                  {g.services.map((s) => (
                    <li key={s.name} className={`grid gap-x-10 gap-y-3 border-b py-8 lg:grid-cols-[1.1fr_1.3fr_1fr] lg:py-10 ${l.rule}`}>
                      <h3 className="wide text-[1.6rem] leading-tight font-semibold lg:text-[1.9rem]">{s.name}</h3>
                      <p className={`max-w-[44ch] text-lg leading-relaxed ${l.soft}`}>{s.detail}</p>
                      <ul className="grid content-start gap-1.5 font-medium">
                        {s.gets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            </Section>
          );
        })}

        <Cta title="Not sure which one you need?" text="Describe the problem in plain words. We will suggest where to start." />
      </main>
      <Footer />
    </>
  );
}

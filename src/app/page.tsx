import Link from "next/link";
import { Ads } from "@/components/Ads";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Paint } from "@/components/Paint";
import { RoughToFinished } from "@/components/RoughToFinished";
import { ScrollVars } from "@/components/ScrollVars";
import { shell } from "@/components/Section";
import { WorkGallery } from "@/components/WorkGallery";
import { World } from "@/components/World";
import { pageMeta } from "@/lib/seo";
import { address, contact, groups, showPaint, site } from "@/lib/site";

export const metadata = pageMeta({ path: "/" });

const schema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  description: site.description,
  email: contact.email,
  address: address.schema,
  areaServed: ["Australia", "New Zealand", "Worldwide"],
  makesOffer: groups.flatMap((g) =>
    g.services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.text } })),
  ),
};

/* Two rows of services that slide against each other while the page scrolls. */
const rows = [
  ["3D websites", "AI agents", "Shopify", "Landing pages", "CRM systems"],
  ["Klaviyo emails", "AI ads", "SEO and GEO", "Figma to web", "Automation"],
];

const themes = ["blue", "paper", "graphite"] as const;
const button = "rounded-full bg-white px-6 py-3.5 text-[15px] font-medium text-ink hover:bg-[#dceffe]";

/*
 * data-theme-to: light of the scene while this section is in view.
 * data-quiet: lowers and softens the field behind long text.
 * data-plant: the V stands here, below the [data-copy] block.
 */
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <World>
        {showPaint && <Paint />}
        <ScrollVars />
        <Header />

        <main id="top" className="relative z-20 overflow-x-clip">
          <section data-theme-to="graphite" data-paint="#2798f5" data-plant className="min-h-svh text-center">
            <div data-copy className={`${shell} flex flex-col items-center pt-28 lg:pt-[max(7.5rem,15svh)]`}>
              <h1 className="wide text-[clamp(2.2rem,min(4.7vw,9svh),5.6rem)] leading-[1.03] font-semibold">
                <span className="lg:block">Websites people remember.</span> <span className="lg:block">Systems that run the business.</span>
              </h1>
              <p className="mt-5 max-w-[50ch] text-[17px] leading-relaxed text-balance text-(--soft) sm:text-lg">
                We design the site your customers see, then build the CRM, AI agents and automation behind it.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[15px] font-medium">
                <Link href="/contact" className={button}>Start a project</Link>
                <Link href="/work" className="py-2 underline decoration-white/40 underline-offset-[6px] hover:decoration-white">See our work</Link>
              </div>
            </div>
          </section>

          <section data-theme-to="graphite" data-paint="#2798f5" data-scroll="through" className="overflow-hidden pt-[8svh] pb-[42svh]">
            <div className="grid gap-[2vw]">
              {rows.map((row, i) => (
                <p
                  key={i}
                  className="wide flex w-max gap-[0.42em] text-[clamp(3.6rem,10.5vw,10.5rem)] leading-none font-bold whitespace-nowrap will-change-transform"
                  style={{ transform: i ? "translate3d(calc(-52% + var(--p, .5) * 46%), 0, 0)" : "translate3d(calc(4% - var(--p, .5) * 46%), 0, 0)" }}
                >
                  {row.map((name, j) => (
                    <span key={name} className={(i + j) % 2 ? "text-transparent [-webkit-text-stroke:2px_#8cc8fb]" : ""}>
                      {name}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </section>

          <section data-theme-to="paper" data-paint="#a6d4fc" data-quiet data-scroll="pin" className="h-[260svh]">
            <RoughToFinished />
          </section>

          <div id="services">
            {groups.map((g, i) => (
              <section key={g.id} data-theme-to={themes[i]} data-paint="#8cc8fb" data-quiet className="flex min-h-[130svh] items-center py-24">
                <div className={`${shell} grid items-center gap-8 lg:grid-cols-2 lg:gap-12`}>
                  <div data-object={g.id} aria-hidden="true" className={`h-[270px] w-full lg:h-[540px] ${i % 2 ? "" : "lg:order-2"}`} />
                  <div className={`max-w-[30rem] ${i % 2 ? "lg:justify-self-end" : ""}`}>
                    <h2 className="wide text-[clamp(2.8rem,6.2vw,5.6rem)] leading-[0.95] font-semibold">{g.name}</h2>
                    <p className="mt-5 text-lg leading-relaxed text-(--soft)">{g.line}</p>
                    <ul className="mt-8 border-t border-(--rule)">
                      {g.services.map((s) => (
                        <li key={s.name} className="border-b border-(--rule) py-3.5">
                          <p className="font-semibold">{s.name}</p>
                          <p className="text-(--soft)">{s.text}</p>
                        </li>
                      ))}
                    </ul>
                    <Link href={`/services#${g.id}`} className="mt-7 inline-block py-2 font-medium underline decoration-current/40 underline-offset-[6px] hover:decoration-current">
                      More about {g.name}
                    </Link>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <section data-theme-to="blue" data-paint="#0e1216" data-quiet id="work" className="min-h-svh pt-24 pb-[24svh] text-center">
            <h2 className="wide px-5 text-[clamp(2.4rem,5vw,4.4rem)] leading-none font-semibold">Selected work</h2>
            <div className="mt-6 lg:mt-4"><WorkGallery /></div>
            <Link href="/work" className="mt-2 inline-block py-2 font-medium underline decoration-current/40 underline-offset-[6px] hover:decoration-current">
              More about our work
            </Link>
          </section>

          <section data-theme-to="paper" data-paint="#a6d4fc" data-quiet id="ads" className="pt-24 pb-[38svh] lg:pt-32">
            <div className={shell}><Ads /></div>
          </section>

          <section data-theme-to="blue" data-paint="#0e1216" data-plant id="contact" className="min-h-svh text-center">
            <div data-copy className={`${shell} flex flex-col items-center pt-[max(6rem,14svh)]`}>
              <h2 className="wide text-[clamp(2.6rem,min(6vw,11svh),6rem)] leading-none font-semibold">Bring us the rough idea.</h2>
              <p className="mt-5 max-w-[42ch] text-lg text-(--soft)">Tell us what you need and we will help you shape it.</p>
              <Link href="/contact" className={`mt-7 ${button}`}>Start a project</Link>
            </div>
          </section>
        </main>
        <Footer />
      </World>
    </>
  );
}

import Link from "next/link";
import { Cta } from "@/components/Cta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Section, shell } from "@/components/Section";
import { ShipmentDemo } from "@/components/ShipmentDemo";
import { breadcrumb, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const path = "/import-export-australia-new-zealand";
const description =
  "Websites, CRMs, customer portals and document automation for import and export businesses in Australia and New Zealand.";

export const metadata = pageMeta({ path, title: "Import & Export Websites and Systems, AU & NZ", description });

const builds = [
  { name: "Quote-ready website", text: "Buyers send the route, cargo and dates in one form, so you can price the job without five emails." },
  { name: "Import and export CRM", text: "Every enquiry, supplier, buyer and shipment in one place, with the next step always clear." },
  { name: "Document automation", text: "Commercial invoices, packing lists and quotes filled in from one record and checked by you." },
  { name: "Customer portal", text: "Customers see their orders, files and shipment status without having to ask." },
  { name: "AI enquiry agent", text: "Answers common questions after hours, collects the details and hands the lead to your team." },
];

const questions = [
  { q: "Do you handle customs clearance or freight?", a: "No. We build the website and systems. Your customs broker and freight forwarder keep doing their part." },
  { q: "Can you work with the software we already use?", a: "Often, yes. If your accounting, stock or email tool allows connections, we can link to it. We check this before we quote." },
  { q: "Do we have to replace everything at once?", a: "No. Most teams should start with the one step that wastes the most time, then add to it." },
  { q: "Who approves quotes and documents?", a: "You do. The system prepares them, and a person on your team checks them before they go out." },
];

export default function ImportExport() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumb("Import and export", path),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Websites and systems for import and export businesses",
            description,
            areaServed: [{ "@type": "Country", name: "Australia" }, { "@type": "Country", name: "New Zealand" }],
            provider: { "@type": "ProfessionalService", name: site.name, url: site.url },
          },
        ]}
      />
      <Header text="dark" />
      <main className="overflow-x-clip">
        <Section look="paper" className="pt-40 pb-20 lg:pt-52 lg:pb-28">
          <div className={shell}>
            <h1 className="wide max-w-[17ch] text-[clamp(2.4rem,6.3vw,6rem)] leading-[0.98] font-semibold">
              Websites and systems for <span className="text-blue">importers and exporters.</span>
            </h1>
            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <p className="max-w-[46ch] text-lg leading-relaxed text-[#46505a]">
                For trading businesses in Australia and New Zealand that still run on spreadsheets, inboxes and copy and paste.
              </p>
              <Link href="/contact" className="w-fit shrink-0 rounded-full bg-blue px-6 py-3.5 text-[15px] font-medium text-white hover:bg-[#1731d6]">Start a project</Link>
            </div>
          </div>
        </Section>

        <Section look="blue" className="py-20 lg:py-28">
          <div className={shell}>
            <h2 className="wide mb-10 max-w-[18ch] text-[clamp(2.1rem,4.6vw,4.2rem)] leading-[1.02] font-semibold lg:mb-14">One shipment, one record, start to finish.</h2>
            <ShipmentDemo />
          </div>
        </Section>

        <Section look="paper" className="py-20 lg:py-28">
          <div className={shell}>
            <h2 className="wide text-[clamp(2.1rem,4.6vw,4.2rem)] leading-[1.02] font-semibold">What we can build</h2>
            <ul className="mt-10 border-t border-ink/20">
              {builds.map((b) => (
                <li key={b.name} className="grid gap-x-12 gap-y-2 border-b border-ink/20 py-7 lg:grid-cols-2 lg:py-9">
                  <h3 className="wide text-[1.6rem] leading-tight font-semibold lg:text-[2rem]">{b.name}</h3>
                  <p className="max-w-[48ch] text-lg leading-relaxed text-[#46505a]">{b.text}</p>
                </li>
              ))}
            </ul>

            <h2 className="wide mt-24 text-[clamp(2.1rem,4.6vw,4.2rem)] leading-[1.02] font-semibold lg:mt-32">Common questions</h2>
            <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2">
              {questions.map((x) => (
                <div key={x.q}>
                  <h3 className="text-xl font-semibold">{x.q}</h3>
                  <p className="mt-2 max-w-[48ch] text-lg leading-relaxed text-[#46505a]">{x.a}</p>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Cta title="Which step slows you down?" text="Tell us how an order moves through your business today. We will show you what to fix first." />
      </main>
      <Footer />
    </>
  );
}

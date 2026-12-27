import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Section, shell } from "@/components/Section";
import { breadcrumb, pageMeta } from "@/lib/seo";
import { address, contact } from "@/lib/site";

const path = "/contact";

export const metadata = pageMeta({
  path,
  title: "Start a Project",
  description: "Tell Vyce Lab about the website, store, ads, CRM or automation you need.",
});

export default function Contact() {
  return (
    <>
      <JsonLd data={breadcrumb("Contact", path)} />
      <Header />
      <main className="overflow-x-clip">
        <Section look="graphite" className="pt-36 pb-20 lg:pt-48 lg:pb-32">
          <div className={`${shell} grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16`}>
            <div>
              <h1 className="wide max-w-[9ch] text-[clamp(2.7rem,6vw,5.6rem)] leading-[0.96] font-semibold">Tell us what you need.</h1>
              <p className="mt-7 max-w-[36ch] text-lg leading-relaxed text-[#d3dae2]">A rough idea is enough. Plain words are better than a perfect brief.</p>
              <dl className="mt-10 grid gap-5 text-lg">
                <div>
                  <dt className="text-mist">Email</dt>
                  {contact.emails.map((e) => (
                    <dd key={e} className="font-semibold"><a href={`mailto:${e}`} className="inline-block py-0.5 hover:text-sky">{e}</a></dd>
                  ))}
                </div>
                {contact.whatsapp && (
                  <div>
                    <dt className="text-mist">WhatsApp</dt>
                    <dd className="font-semibold"><a href={`https://wa.me/${contact.whatsapp}`} className="hover:text-sky">+{contact.whatsapp}</a></dd>
                  </div>
                )}
                <div>
                  <dt className="text-mist">Office</dt>
                  <dd className="font-semibold">
                    <address className="not-italic">
                      {address.lines.map((l) => (
                        <span key={l} className="block">{l}</span>
                      ))}
                    </address>
                  </dd>
                </div>
              </dl>
            </div>
            <ContactForm />
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}

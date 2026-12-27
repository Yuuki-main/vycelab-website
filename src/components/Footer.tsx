import Link from "next/link";
import { address, contact, groups, pages, site } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative z-[35] bg-graphite text-paper">
      <div className="mx-auto grid w-full max-w-[1320px] gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.6fr_1fr_1fr] lg:px-12">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo className="h-12 w-auto" />
          <p className="mt-5 max-w-[34ch] text-mist">Websites, growth and automation, built by one team.</p>
          <address className="mt-5 text-mist not-italic">
            {address.lines.map((l) => (
              <span key={l} className="block">{l}</span>
            ))}
          </address>
        </div>
        <nav aria-label="Services" className="grid content-start gap-1">
          {groups.map((g) => (
            <Link key={g.id} href={`/services#${g.id}`} className="w-fit py-1.5 hover:text-sky">{g.name}</Link>
          ))}
        </nav>
        <nav aria-label="Pages" className="grid content-start gap-1">
          {[...pages, { href: "/contact", label: "Contact" }].map((p) => (
            <Link key={p.href} href={p.href} className="w-fit py-1.5 hover:text-sky">{p.label}</Link>
          ))}
          {contact.email && <a href={`mailto:${contact.email}`} className="w-fit py-1.5 hover:text-sky">{contact.email}</a>}
        </nav>
      </div>
      <p className="mx-auto w-full max-w-[1320px] px-5 pb-10 text-sm text-mist sm:px-8 lg:px-12">© {site.name}</p>
    </footer>
  );
}

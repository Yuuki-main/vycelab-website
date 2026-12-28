import Link from "next/link";
import { Header } from "@/components/Header";
import { Section, shell } from "@/components/Section";

export default function NotFound() {
  return (
    <>
      <Header text="blue" />
      <main>
        <Section look="blue" className="flex min-h-svh items-center">
          <div className={shell}>
            <h1 className="wide max-w-[12ch] text-[clamp(2.7rem,7.6vw,7.2rem)] leading-[0.96] font-semibold">This page does not exist.</h1>
            <Link href="/" className="mt-9 inline-block rounded-full bg-white px-6 py-3.5 font-medium text-ink hover:bg-[#dceffe]">Go to the homepage</Link>
          </div>
        </Section>
      </main>
    </>
  );
}

"use client";

import { useState } from "react";

const steps = [
  { name: "Enquiry", text: "A buyer asks for a price on your website. The system saves it and replies straight away.", row: ["Enquiry", "20 ft container, furniture"] },
  { name: "Quote", text: "A quote is prepared for you to approve, then sent. If nobody answers, it follows up.", row: ["Quote", "Approved and sent"] },
  { name: "Documents", text: "The commercial invoice and packing list are filled in from the same record.", row: ["Documents", "2 drafted for review"] },
  { name: "In transit", text: "Your customer can check progress on their own page instead of emailing you.", row: ["Customer update", "Sent"] },
  { name: "Paid", text: "The invoice goes out, reminders run on time and the job closes.", row: ["Invoice", "Paid"] },
];

/** One example shipment moving through the system. Clearly sample data. */
export function ShipmentDemo() {
  const [at, setAt] = useState(0);
  const done = at / (steps.length - 1);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
      <ol className="border-t border-white/35">
        {steps.map((s, i) => (
          <li key={s.name} className="border-b border-white/35">
            <button type="button" onClick={() => setAt(i)} aria-pressed={i === at} className="group flex w-full items-center justify-between gap-6 py-4 text-left">
              <span className={`wide text-2xl font-semibold lg:text-[1.8rem] ${i === at ? "" : "text-[#cdd5ff] group-hover:text-white"}`}>{s.name}</span>
              <span aria-hidden="true" className={`size-3.5 shrink-0 rounded-full border-2 border-white ${i <= at ? "bg-white" : ""}`} />
            </button>
          </li>
        ))}
      </ol>

      <div className="rounded-xl bg-white p-6 text-ink shadow-[0_30px_70px_-30px_rgba(4,10,60,.6)] sm:p-9">
        <div className="flex justify-between gap-4 text-lg font-semibold">
          <span>Shanghai</span>
          <span>Sydney</span>
        </div>
        <div aria-hidden="true" className="relative mt-5 h-9">
          <div className="absolute inset-x-0 top-6 border-t-2 border-dashed border-[#b9c2cd]" />
          <div className="absolute top-6 left-0 h-0.5 w-full origin-left bg-blue transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${done})` }} />
          <div className="absolute inset-y-0 right-12 left-0 transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `translateX(${done * 100}%)` }}>
            <svg viewBox="0 0 48 32" className="h-8 w-12">
              <path d="M10 9h7v7h-7zM26 9h7v7h-7z" fill="#8fa0ff" />
              <path d="M18 9h7v7h-7zM18 1h7v7h-7z" fill="#1f3dff" />
              <path d="M36 5h6v11h-6z" fill="#5b6570" />
              <path d="M2 17h44l-6 11H8z" fill="#0e1216" />
            </svg>
          </div>
        </div>
        <p aria-live="polite" className="mt-7 min-h-[5.2em] max-w-[40ch] text-lg leading-relaxed sm:min-h-[3.4em]">{steps[at].text}</p>
        <dl className="mt-5 border-t border-line">
          {steps.map((s, i) => (
            <div key={s.name} className={`flex justify-between gap-6 border-b border-line py-3 transition-opacity duration-300 ${i <= at ? "" : "opacity-0"}`} aria-hidden={i > at}>
              <dt className="text-slate">{s.row[0]}</dt>
              <dd className="text-right font-semibold">{s.row[1]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-slate">Example data, not a real shipment.</p>
      </div>
    </div>
  );
}

"use client";

import { type FormEvent, useState } from "react";
import { contact, groups } from "@/lib/site";

const field =
  "mt-2 block w-full rounded-lg border border-[#7a8591] bg-white px-4 py-3 text-[17px] text-ink outline-offset-2 focus-visible:outline-2 focus-visible:outline-blue";

/**
 * Opens the visitor's own email or WhatsApp with the message filled in, so
 * nothing is stored here. Until contact details exist it says so plainly.
 */
export function ContactForm() {
  const [note, setNote] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const body = [`Name: ${get("name")}`, `Email: ${get("email")}`, `Needs: ${data.getAll("need").join(", ") || "Not sure yet"}`, "", get("message")].join("\n");
    if (contact.email) {
      const link = document.createElement("a");
      link.href = `mailto:${contact.email}?subject=${encodeURIComponent(`New project: ${get("name")}`)}&body=${encodeURIComponent(body)}`;
      document.body.append(link);
      link.click();
      link.remove();
      setNote(`Your email app should now be open with the message ready. Press send there to finish. If nothing opened, write to ${contact.email}.`);
    } else if (contact.whatsapp) {
      window.open(`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
      setNote("WhatsApp should now be open with the message ready. Press send there to finish.");
    } else {
      setNote("This form is a preview and is not connected yet, so your message was not sent.");
    }
  };

  return (
    <form onSubmit={submit} className="rounded-xl bg-paper p-6 text-ink sm:p-9">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="font-medium">
          Your name
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="font-medium">
          Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
      </div>
      <fieldset className="mt-7">
        <legend className="font-medium">What do you need?</legend>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {groups.flatMap((g) => g.services).map((s) => (
            <label key={s.name} className="cursor-pointer rounded-full border border-[#7a8591] px-4 py-2 text-[15px] has-checked:border-blue has-checked:bg-blue has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue">
              <input type="checkbox" name="need" value={s.name} className="sr-only" />
              {s.name}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-7 block font-medium">
        Tell us about it
        <textarea name="message" required rows={5} className={field} />
      </label>
      <button type="submit" className="mt-7 rounded-full bg-blue px-7 py-3.5 font-medium text-white hover:bg-[#1731d6] focus-visible:outline-blue">Send message</button>
      <p role="status" className="mt-4 min-h-[1.5em] font-medium">{note}</p>
    </form>
  );
}

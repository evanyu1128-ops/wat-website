"use client";

import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { customerText } from "../lib/public-customer-translations";
// WAT_CUSTOMER_I18N_V3

import { useState } from "react";

export default function EnquiryForm() {
  const { lang } = usePublicLanguage();
  const text = customerText(lang);

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [phone,setPhone] = useState("");
  const [message,setMessage] = useState("");

  const canSend =
    name.trim() &&
    phone.trim();

  const whatsappUrl =
    "https://wa.me/60197585987?text=" +
    encodeURIComponent(
`Hi Wangsa Auto Trading,

Name: ${name}
Email: ${email}
Phone: ${phone}

Enquiry:
${message}`
    );

  return (
    <section className="bg-black px-10 py-20 text-white">
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-8 text-5xl font-bold">{text.contactUs}</h2>

        <div className="grid gap-4">
          <input
            type="text"
            placeholder="Full Name *"
            value={name}
            onChange={(e)=>setName(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <input
            type="tel"
            placeholder="Phone Number *"
            value={phone}
            onChange={(e)=>setPhone(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <textarea
            rows={5}
            placeholder="Message"
            value={message}
            onChange={(e)=>setMessage(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          {canSend ? (
            <a
              href={whatsappUrl}
              target="_blank"
              className="rounded-xl bg-white px-6 py-4 text-center font-bold text-black"
            >
              Send via WhatsApp
            </a>
          ) : (
            <button
              disabled
              className="cursor-not-allowed rounded-xl bg-zinc-700 px-6 py-4 text-center font-bold text-white"
            >{text.enterRequired}</button>
          )}
        </div>
      </div>
    </section>
  );
}

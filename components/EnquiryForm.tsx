"use client";

export default function EnquiryForm() {
  return (
    <section className="bg-black px-10 py-20 text-white">
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-8 text-5xl font-bold">
          Contact Us
        </h2>

        <div className="grid gap-4">
          <input
            type="text"
            placeholder="Full Name"
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <input
            type="email"
            placeholder="Email"
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <input
            type="tel"
            placeholder="Phone Number"
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <textarea
            placeholder="Message"
            rows={5}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4"
          />

          <button
            className="rounded-xl bg-white px-6 py-4 font-bold text-black"
          >
            Send Enquiry
          </button>
        </div>
      </div>
    </section>
  );
}

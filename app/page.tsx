import Navbar from "../components/Navbar";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <section className="px-10 py-24 text-center">
        <h2 className="mb-6 text-6xl font-bold">
          Premium Pre-Owned Vehicles
        </h2>

        <p className="mb-10 text-xl text-zinc-400">
          Discover quality used vehicles with confidence.
        </p>

        <a
          href="/vehicles"
          className="inline-block rounded-lg bg-white px-8 py-4 font-bold text-black"
        >
          Browse Inventory
        </a>
      </section>

      <section className="px-10 py-20">
        <h3 className="mb-10 text-4xl font-bold">
          Featured Vehicles
        </h3>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl bg-zinc-900 p-6">
            <h4 className="text-xl font-bold">BMW X5</h4>
            <p>RM 245,000</p>
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            <h4 className="text-xl font-bold">Toyota Alphard</h4>
            <p>RM 188,000</p>
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            <h4 className="text-xl font-bold">Mercedes C200</h4>
            <p>RM 128,000</p>
          </div>
        </div>
      </section>

      <section className="bg-zinc-950 px-10 py-20">
        <h3 className="mb-8 text-4xl font-bold">
          Contact WAT Automotive
        </h3>

        <p>Phone: +60 XX-XXXX XXXX</p>
        <p>Email: sales@watautomotive.com</p>
        <p>Kuala Lumpur, Malaysia</p>
      </section>
    </main>
  );
}

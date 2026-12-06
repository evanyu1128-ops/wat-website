export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="flex items-center justify-between px-10 py-6 border-b border-zinc-800">
        <h1 className="text-2xl font-bold">WAT Automotive</h1>

        <div className="flex gap-6">
          <a href="#">Home</a>
          <a href="#">Vehicles</a>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </div>
      </nav>

      <section className="px-10 py-24 text-center">
        <h2 className="text-6xl font-bold mb-6">
          Premium Pre-Owned Vehicles
        </h2>

        <p className="text-zinc-400 text-xl mb-10">
          Discover quality used vehicles with confidence.
        </p>

        <button className="bg-white text-black px-8 py-4 rounded-lg font-bold">
          Browse Inventory
        </button>
      </section>

      <section className="px-10 py-20">
        <h3 className="text-4xl font-bold mb-10">
          Featured Vehicles
        </h3>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-zinc-900 p-6 rounded-xl">
            <h4 className="text-xl font-bold">
              BMW X5
            </h4>
            <p>RM 245,000</p>
          </div>

          <div className="bg-zinc-900 p-6 rounded-xl">
            <h4 className="text-xl font-bold">
              Toyota Alphard
            </h4>
            <p>RM 188,000</p>
          </div>

          <div className="bg-zinc-900 p-6 rounded-xl">
            <h4 className="text-xl font-bold">
              Mercedes C200
            </h4>
            <p>RM 128,000</p>
          </div>
        </div>
      </section>

      <section className="px-10 py-20 bg-zinc-950">
        <h3 className="text-4xl font-bold mb-8">
          Contact WAT Automotive
        </h3>

        <p>Phone: +60 XX-XXXX XXXX</p>

        <p>Email: sales@watautomotive.com</p>

        <p>Kuala Lumpur, Malaysia</p>
      </section>
    </main>
  );
}
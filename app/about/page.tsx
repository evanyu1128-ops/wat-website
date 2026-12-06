import Navbar from "../../components/Navbar";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="p-10">
        <h1 className="mb-8 text-5xl font-bold">
          About WAT Automotive
        </h1>

        <p className="text-zinc-400">
          Premium pre-owned vehicle dealership.
        </p>
      </div>
    </main>
  );
}

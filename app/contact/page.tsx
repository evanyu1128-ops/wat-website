import Navbar from "../../components/Navbar";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="mx-auto max-w-5xl px-10 py-16">
        <h1 className="mb-8 text-5xl font-bold">
          Contact Wangsa Auto Trading
        </h1>

        <div className="space-y-4 text-lg">
          <p>
            Office: +60 7-431 0046
          </p>

          <p>
            Office: +60 7-434 4046
          </p>

          <p>
            Mobile: +60 19-758 5987 (Mr Ong)
          </p>

          <p>
            Email: wangsa_auto@outlook.com
          </p>

          <p>
            Address: No. 59, Jalan Chengal,
            Taman Makmur,
            83000 Batu Pahat,
            Johor, Malaysia
          </p>

          <p>
            Business Hours:
            Monday - Saturday,
            9:00 AM - 6:00 PM
          </p>
        </div>
      </div>
    </main>
  );
}

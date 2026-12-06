import Navbar from "../../components/Navbar";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="p-10">
        <h1 className="mb-8 text-5xl font-bold">
          Contact Us
        </h1>

        <p>Phone: +60 XX-XXXX XXXX</p>
        <p>Email: sales@watautomotive.com</p>
        <p>Kuala Lumpur, Malaysia</p>
      </div>
    </main>
  );
}

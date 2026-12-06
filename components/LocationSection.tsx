export default function LocationSection() {
  return (
    <section className="bg-black px-10 py-20 text-white">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-8 text-5xl font-bold">
          Visit Our Showroom
        </h2>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-zinc-900 p-8">
            <h3 className="mb-4 text-2xl font-bold">
              Business Hours
            </h3>

            <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
            <p>Saturday: 9:00 AM - 5:00 PM</p>
            <p>Sunday: By Appointment</p>

            <div className="mt-6">
              <p>
                <strong>Phone:</strong>
                {" "}
                +60 12-345 6789
              </p>

              <p>
                <strong>Email:</strong>
                {" "}
                sales@watautomotive.com
              </p>

              <p>
                <strong>Location:</strong>
                {" "}
                Kuala Lumpur, Malaysia
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl">
            <iframe
              src="https://maps.google.com/maps?q=Kuala%20Lumpur&t=&z=13&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

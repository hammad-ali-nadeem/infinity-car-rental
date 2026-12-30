
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Quality Vehicles",
    description:
      "A selection of vehicles maintained to provide a comfortable and reliable journey.",
  },
  {
    number: "02",
    title: "Simple Booking",
    description:
      "A straightforward rental experience with clear communication and support.",
  },
  {
    number: "03",
    title: "Reliable Service",
    description:
      "A dedicated team to help manage your rental requirements from start to finish.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="border-b border-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            Infinity<span className="text-blue-600">.</span>
            <span className="ml-1 text-slate-500">Car Rental</span>
          </Link>

          <nav className="flex items-center gap-6">
            <a
              href="#services"
              className="hidden text-sm font-medium text-slate-600 hover:text-blue-600 sm:block"
            >
              Our Services
            </a>

            <a
              href="#about"
              className="hidden text-sm font-medium text-slate-600 hover:text-blue-600 sm:block"
            >
              About Us
            </a>

            <Link
              href="/admin/login"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Admin Login
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-36">
          <div>
            <span className="inline-flex rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-sm font-medium text-blue-300">
              Your Journey, Our Priority
            </span>

            <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Drive Your Journey
              <span className="block text-blue-400">
                With Confidence.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Discover a convenient way to rent a car. Whether it is a
              business trip, family journey or a special occasion, Infinity
              Car Rental is here to help.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#contact"
                className="rounded-lg bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-700"
              >
                Contact Us
              </a>

              <a
                href="#services"
                className="rounded-lg border border-white/20 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Explore Services
              </a>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur-sm">
              <div className="flex aspect-[5/4] items-center justify-center rounded-2xl bg-gradient-to-br from-blue-900 to-slate-800">
                <div className="text-center">
                  <div className="text-8xl font-bold text-white/10">
                    IR
                  </div>
                  <p className="mt-3 text-sm tracking-[0.35em] text-blue-300">
                    INFINITY CAR RENTAL
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-6 h-28 w-28 rounded-full bg-blue-600/20 blur-3xl" />
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold uppercase tracking-widest text-blue-600">
              What We Offer
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              A Better Car Rental Experience
            </h2>

            <p className="mt-5 leading-7 text-slate-500">
              We focus on making your rental experience convenient,
              comfortable and dependable.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="rounded-2xl border border-slate-200 p-8 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <span className="text-3xl font-bold text-blue-600">
                  {feature.number}
                </span>

                <h3 className="mt-6 text-xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-7 text-slate-500">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-slate-50 px-6 py-24">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-semibold uppercase tracking-widest text-blue-600">
            About Infinity
          </p>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Your Travel Partner
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            At Infinity Car Rental, our goal is to make car rentals
            straightforward. We aim to provide dependable vehicles,
            responsive service and a smooth experience for every customer.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-blue-700 px-6 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready for Your Next Journey?
          </h2>

          <p className="mt-5 leading-7 text-blue-100">
            Get in touch with our team to discuss your car rental
            requirements.
          </p>

          <Link
            href="/admin/login"
            className="mt-8 inline-flex rounded-lg bg-white px-7 py-3.5 font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            Staff Portal
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 px-6 py-8 text-center text-sm text-slate-400">
        <p>
          © 2026 Infinity Car Rental. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

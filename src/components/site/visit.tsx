import { Clock, MapPin, Phone } from "lucide-react";
import { RESTAURANT } from "@/lib/restaurant";

export function Visit() {
  return (
    <section id="visit" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Find us</p>
      <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">Hours &amp; location</h2>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-7">
          <Clock className="h-6 w-6 text-accent" />
          <h3 className="mt-4 text-xl font-semibold">Opening hours</h3>
          <ul className="mt-4 space-y-2 text-muted-foreground">
            {RESTAURANT.hours.map((h) => (
              <li key={h.days} className="flex justify-between gap-4">
                <span>{h.days}</span>
                <span className="text-foreground">{h.time}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-7">
          <MapPin className="h-6 w-6 text-accent" />
          <h3 className="mt-4 text-xl font-semibold">Address</h3>
          <p className="mt-4 text-muted-foreground">{RESTAURANT.address}</p>
          <p className="mt-1 text-muted-foreground">{RESTAURANT.city}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-7">
          <Phone className="h-6 w-6 text-accent" />
          <h3 className="mt-4 text-xl font-semibold">Call or WhatsApp</h3>
          <a
            href={`tel:+${RESTAURANT.whatsappNumber}`}
            className="mt-4 block text-lg text-foreground hover:text-primary"
          >
            {RESTAURANT.phoneDisplay}
          </a>
          <p className="mt-1 text-muted-foreground">Delivery across Juba during opening hours.</p>
        </div>
      </div>
    </section>
  );
}

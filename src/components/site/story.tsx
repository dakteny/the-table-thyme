import grillChef from "@/assets/grill-chef.jpg";

const STEPS = [
  { n: "01", title: "Choose your dishes", text: "Add favourites from the menu to your order." },
  { n: "02", title: "Send on WhatsApp", text: "Your order opens in WhatsApp, ready to send to us." },
  { n: "03", title: "Pay on arrival", text: "Cash or mobile money when you get your food." },
];

export function Story() {
  return (
    <section id="story" className="scroll-mt-20 border-y border-border bg-card/40">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 md:grid-cols-2">
        <div className="relative">
          <img
            src={grillChef}
            alt="Our chef turning meat skewers over a glowing charcoal grill"
            loading="lazy"
            width={1024}
            height={1536}
            className="aspect-[4/5] w-full rounded-3xl object-cover shadow-card"
          />
          <div className="pattern-weave absolute -bottom-3 left-8 right-8 h-3 rounded-full" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Our story</p>
          <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">Cooked slow, over real fire.</h2>
          <p className="mt-6 text-lg text-muted-foreground">
            Ember &amp; Olive began with a charcoal grill and recipes passed down at family tables
            across South Sudan and East Africa. Every plate is cooked to order — smoky shaiyah,
            fish from the Nile, kisra made by hand.
          </p>
          <ol className="mt-10 space-y-6">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-5">
                <span className="font-display text-3xl font-semibold text-primary">{s.n}</span>
                <div>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

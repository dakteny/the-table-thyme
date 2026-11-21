import { ArrowDown, Bike, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroFeast from "@/assets/hero-feast.jpg";

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-[92vh] items-end overflow-hidden">
      <img
        src={heroFeast}
        alt="A table of grilled meat, jollof rice, ugali, greens and chapati beside a charcoal fire"
        className="absolute inset-0 h-full w-full object-cover"
        width={1536}
        height={1024}
      />
      <div className="absolute inset-0 bg-gradient-fade" />
      <div className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-32">
        <p className="animate-rise mb-5 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-background/40 px-4 py-1.5 text-sm text-accent backdrop-blur">
          <Flame className="h-4 w-4" /> Charcoal-fired African kitchen · Juba
        </p>
        <h1 className="animate-rise max-w-3xl text-5xl font-semibold leading-[1.02] sm:text-7xl [animation-delay:120ms]">
          Home flavours,
          <br />
          <em className="font-normal text-primary">straight from the fire.</em>
        </h1>
        <p className="animate-rise mt-6 max-w-xl text-lg text-muted-foreground [animation-delay:240ms]">
          Order shaiyah, Nile tilapia, jollof and more. We cook it fresh and bring it to your door —
          pay with cash or mobile money when it arrives.
        </p>
        <div className="animate-rise mt-9 flex flex-wrap gap-3 [animation-delay:360ms]">
          <Button asChild variant="hero" size="xl">
            <a href="#menu">
              <Bike /> Order now
            </a>
          </Button>
          <Button asChild variant="glass" size="xl">
            <a href="#story">
              Our story <ArrowDown />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

import { RESTAURANT } from "@/lib/restaurant";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="pattern-weave h-2" />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-10 text-sm text-muted-foreground sm:flex-row">
        <span className="font-display text-lg text-foreground">
          Ember <span className="text-primary">&amp;</span> Olive
        </span>
        <span>
          © {new Date().getFullYear()} {RESTAURANT.name} · {RESTAURANT.city}
        </span>
      </div>
    </footer>
  );
}

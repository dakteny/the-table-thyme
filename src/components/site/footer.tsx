import dakLogo from "@/assets/dak-logo.png";
import { RESTAURANT } from "@/lib/restaurant";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="pattern-weave h-2" />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-10 text-sm text-muted-foreground sm:flex-row">
        <span className="flex items-center gap-2.5 font-display text-lg text-foreground">
          <img src={dakLogo} alt="" width={36} height={36} className="h-9 w-9" />
          Dak <span className="text-primary">Restaurant</span>
        </span>
        <span>
          © {new Date().getFullYear()} {RESTAURANT.name} · {RESTAURANT.city}
        </span>
      </div>
    </footer>
  );
}

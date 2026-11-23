import dakLogo from "@/assets/dak-logo.png";
import { ShoppingBag, User } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useUser } from "@/hooks/use-user";
import { Button } from "@/components/ui/button";
import { itemCount } from "@/lib/cart";
import { RESTAURANT } from "@/lib/restaurant";
import { useCart } from "./cart-context";

export function Header() {
  const { lines, setOpen } = useCart();
  const count = itemCount(lines);
  const { user } = useUser();

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border/40 bg-background/70 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#top" className="flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight">
          <img src={dakLogo} alt="" width={36} height={36} className="h-9 w-9" />
          Dak <span className="text-primary">Restaurant</span>
        </a>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#menu" className="transition-colors hover:text-foreground">Menu</a>
          <a href="#story" className="transition-colors hover:text-foreground">Our story</a>
          <a href="#visit" className="transition-colors hover:text-foreground">Hours &amp; location</a>
        </nav>
        <div className="flex items-center gap-2">
        <Button asChild variant="glass" size="sm">
          <Link to={user ? "/account" : "/auth"} aria-label={user ? "My account" : "Sign in"}>
            <User />
            <span className="hidden sm:inline">{user ? "Account" : "Sign in"}</span>
          </Link>
        </Button>
        <Button variant="hero" onClick={() => setOpen(true)} aria-label={`Open order, ${count} items`}>
          <ShoppingBag />
          <span className="hidden sm:inline">Your order</span>
          {count > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-background px-1.5 text-xs text-foreground">
              {count}
            </span>
          )}
        </Button>
        </div>
      </div>
      <span className="sr-only">{RESTAURANT.name}</span>
    </header>
  );
}

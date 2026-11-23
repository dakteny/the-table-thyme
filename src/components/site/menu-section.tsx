import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatSSP } from "@/lib/cart";
import { CATEGORIES, type MenuCategory, type MenuItem } from "@/lib/menu";
import { useMenu } from "@/lib/use-menu";
import { useCart } from "./cart-context";

export function MenuSection() {
  const [active, setActive] = useState<MenuCategory | "All">("All");
  const { data: menu = [] } = useMenu();
  const items = active === "All" ? menu : menu.filter((m) => m.category === active);

  return (
    <section id="menu" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The menu</p>
          <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">Pick your plate</h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            All prices in South Sudanese pounds. Tap a dish to add it to your order.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={active === c}
              onClick={() => setActive(c)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors",
                active === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/60 hover:text-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <DishCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

function DishCard({ item }: { item: MenuItem }) {
  const { lines, add, updateQty } = useCart();
  const qty = lines.find((l) => l.id === item.id)?.qty ?? 0;

  const handleAdd = () => {
    add(item);
    toast.success(`${item.name} added to your order`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-transform duration-300 hover:-translate-y-1">
      {item.image ? (
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {item.tag && (
            <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              {item.tag}
            </span>
          )}
        </div>
      ) : (
        <div className="pattern-weave h-1.5 opacity-70" />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold">{item.name}</h3>
          <span className="shrink-0 font-semibold text-accent">{formatSSP(item.price)}</span>
        </div>
        <p className="mt-2 flex-1 text-sm text-muted-foreground">{item.description}</p>
        <div className="mt-5">
          {qty === 0 ? (
            <Button variant="hero" className="w-full" onClick={handleAdd}>
              <Plus /> Add to order
            </Button>
          ) : (
            <div className="flex items-center justify-between rounded-full border border-primary/50 p-1">
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full"
                aria-label={`Remove one ${item.name}`}
                onClick={() => updateQty(item.id, qty - 1)}
              >
                <Minus />
              </Button>
              <span className="text-sm font-semibold">{qty} in your order</span>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full"
                aria-label={`Add one ${item.name}`}
                onClick={() => updateQty(item.id, qty + 1)}
              >
                <Plus />
              </Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

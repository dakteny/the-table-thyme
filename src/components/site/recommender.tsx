import { useState, type FormEvent } from "react";
import { Sparkles, Plus } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatSSP } from "@/lib/cart";
import { useMenu } from "@/lib/use-menu";
import { recommendDishes, type Recommendation } from "@/lib/recommend.functions";
import { useCart } from "./cart-context";

const EXAMPLES = ["No meat, I love spicy food", "Something light, no gluten", "Hungry for grilled meat with a cold drink"];

export function Recommender() {
  const { data: menu = [] } = useMenu();
  const { add } = useCart();
  const recommend = useServerFn(recommendDishes);
  const [prefs, setPrefs] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!prefs.trim()) return void toast.error("Tell us what you like first");
    setBusy(true);
    try {
      const r = await recommend({
        data: {
          prefs,
          menu: menu.map(({ id, name, description, category, price }) => ({ id, name, description, category, price })),
        },
      });
      if (r.error) toast.error(r.error);
      setResults(r.items);
    } catch {
      toast.error("We couldn't get suggestions right now. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="for-you" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-24">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-10">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          <Sparkles className="h-4 w-4" /> Not sure what to order?
        </p>
        <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Tell us what you like</h2>
        <p className="mt-2 max-w-lg text-muted-foreground">
          Describe your tastes, diet or allergies and we'll suggest dishes from our menu.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <Textarea
            value={prefs}
            maxLength={500}
            onChange={(e) => setPrefs(e.target.value)}
            placeholder="e.g. vegetarian, not too spicy, something filling"
            aria-label="Your tastes or dietary needs"
          />
          <div className="flex flex-wrap items-center gap-2">
            {EXAMPLES.map((ex) => (
              <button key={ex} type="button" onClick={() => setPrefs(ex)} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-primary/60 hover:text-foreground">
                {ex}
              </button>
            ))}
            <Button type="submit" variant="hero" className="ml-auto" disabled={busy}>
              <Sparkles /> {busy ? "Thinking…" : "Suggest dishes"}
            </Button>
          </div>
        </form>
        {results && (
          results.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">No matches found — try describing it differently.</p>
          ) : (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {results.map((r) => {
                const item = menu.find((m) => m.id === r.id);
                if (!item) return null;
                return (
                  <li key={r.id} className="flex items-start gap-3 rounded-xl border border-border p-4">
                    <div className="flex-1">
                      <p className="font-medium">{item.name} <span className="text-accent">· {formatSSP(item.price)}</span></p>
                      <p className="mt-1 text-sm text-muted-foreground">{r.reason}</p>
                    </div>
                    <Button size="icon" variant="hero" aria-label={`Add ${item.name}`} onClick={() => { add(item); toast.success(`${item.name} added to your order`); }}>
                      <Plus />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )
        )}
      </div>
    </section>
  );
}

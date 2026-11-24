import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/use-user";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  buildOrderMessage,
  deliveryFee,
  formatSSP,
  itemCount,
  orderTotal,
  subtotal,
  whatsappOrderUrl,
  type FulfilmentMethod,
  type OrderDetails,
} from "@/lib/cart";
import { RESTAURANT } from "@/lib/restaurant";
import { useCart } from "./cart-context";

function Choice<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2">
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "cursor-pointer rounded-lg border px-3 py-2.5 text-sm transition-colors",
            value === o.value
              ? "border-primary bg-primary/15 text-foreground"
              : "border-border text-muted-foreground hover:border-primary/50",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function CartSheet() {
  const { lines, open, setOpen, updateQty, clear } = useCart();
  const [step, setStep] = useState<"cart" | "details" | "sent">("cart");
  const [method, setMethod] = useState<FulfilmentMethod>("delivery");
  const [payment, setPayment] = useState<OrderDetails["payment"]>("cash");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const { user } = useUser();
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name, phone, address").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (!data) return;
      setName((v) => v || data.full_name);
      setPhone((v) => v || data.phone);
      setAddress((v) => v || data.address);
    });
  }, [user]);

  const handleOpenChange = (o: boolean) => {
    setOpen(o);
    if (!o) setTimeout(() => setStep((s) => (s === "sent" ? "cart" : s)), 300);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!lines.length || sending || !name.trim() || !phone.trim() || (method === "delivery" && !address.trim())) return;
    const details: OrderDetails = {
      name: name.trim(),
      phone: phone.trim(),
      method,
      payment,
      ...(method === "delivery" ? { address: address.trim() } : {}),
      ...(notes.trim() ? { notes } : {}),
    };
    const message = buildOrderMessage(RESTAURANT.name, lines, details);
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    setSending(true);
    if (user) {
      const { error } = await supabase.from("orders").insert({
        user_id: user.id,
        items: lines.map((l) => ({ id: l.id, name: l.name, qty: l.qty, price: l.price })),
        method,
        payment,
        customer_name: details.name,
        phone: details.phone,
        address: details.address ?? null,
        notes: details.notes ?? null,
        total: orderTotal(lines, method),
      });
      if (error) {
        popup?.close();
        setSending(false);
        toast.error("Your order couldn't be saved. Refresh the menu if prices changed, then try again.");
        return;
      }
    }
    const url = whatsappOrderUrl(RESTAURANT.whatsappNumber, message);
    if (popup) popup.location.href = url;
    else window.location.href = url;
    setSending(false);
    clear();
    setStep("sent");
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border p-6">
          <SheetTitle className="font-display text-2xl">
            {step === "details" ? "Your details" : step === "sent" ? "Ready for WhatsApp" : "Your order"}
          </SheetTitle>
          <SheetDescription>
            {step === "details"
              ? "We'll send your order to the restaurant on WhatsApp."
              : step === "sent"
                ? "Thank you!"
                : `${itemCount(lines)} item${itemCount(lines) === 1 ? "" : "s"}`}
          </SheetDescription>
        </SheetHeader>

        {step === "sent" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf/20 text-leaf">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <p className="text-lg">Press send in WhatsApp to confirm your order.</p>
            <p className="text-sm text-muted-foreground">
              We'll reply with your delivery time. Pay with cash or mobile money on arrival.
            </p>
            <Button variant="glass" onClick={() => handleOpenChange(false)}>
              Back to menu
            </Button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground">Your order is empty.</p>
            <Button variant="hero" onClick={() => handleOpenChange(false)}>
              Browse the menu
            </Button>
          </div>
        ) : step === "cart" ? (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={l.id} className="flex items-center gap-3 py-4">
                  <div className="flex-1">
                    <p className="font-medium">{l.name}</p>
                    <p className="text-sm text-muted-foreground">{formatSSP(l.price)} each</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Remove one ${l.name}`}
                      onClick={() => updateQty(l.id, l.qty - 1)}
                    >
                      {l.qty === 1 ? <Trash2 /> : <Minus />}
                    </Button>
                    <span className="w-6 text-center text-sm font-semibold">{l.qty}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Add one ${l.name}`}
                      onClick={() => updateQty(l.id, l.qty + 1)}
                    >
                      <Plus />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-4 border-t border-border p-6">
              <div className="flex justify-between text-lg">
                <span>Subtotal</span>
                <span className="font-semibold text-accent">{formatSSP(subtotal(lines))}</span>
              </div>
              <Button variant="hero" size="xl" className="w-full" onClick={() => setStep("details")}>
                Continue
              </Button>
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="space-y-2">
                <Label>How do you want it?</Label>
                <Choice
                  label="Delivery or pickup"
                  value={method}
                  onChange={setMethod}
                  options={[
                    { value: "delivery", label: `Delivery (+${formatSSP(deliveryFee(lines, "delivery"))})` },
                    { value: "pickup", label: "Pickup (free)" },
                  ]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Your name</Label>
                <Input id="name" maxLength={100} required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  type="tel"
                  required
                  placeholder="09XX XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              {method === "delivery" && (
                <div className="space-y-2">
                  <Label htmlFor="address">Delivery address</Label>
                  <Textarea
                    id="address"
                    required
                    placeholder="Area, street, nearby landmark"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label>Payment</Label>
                <Choice
                  label="Payment method"
                  value={payment}
                  onChange={setPayment}
                  options={[
                    { value: "cash", label: "Cash" },
                    { value: "mobile-money", label: "Mobile money" },
                  ]}
                />
                <p className="text-xs text-muted-foreground">
                  You pay when you receive your food.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Extra spicy, no onions…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2 border-t border-border p-6">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatSSP(subtotal(lines))}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{method === "delivery" ? "Delivery" : "Pickup"}</span>
                <span>{formatSSP(deliveryFee(lines, method))}</span>
              </div>
              <div className="flex justify-between pb-2 text-lg">
                <span>Total</span>
                <span className="font-semibold text-accent">{formatSSP(orderTotal(lines, method))}</span>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="glass" size="xl" onClick={() => setStep("cart")}>
                  Back
                </Button>
                <Button type="submit" disabled={sending} variant="whatsapp" size="xl" className="flex-1">
                  Send order on WhatsApp
                </Button>
              </div>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function MobileOrderBar() {
  const { lines, setOpen } = useCart();
  if (lines.length === 0) return null;
  return (
    <div className="fixed inset-x-4 bottom-4 z-30 md:hidden">
      <Button variant="hero" size="xl" className="w-full justify-between" onClick={() => setOpen(true)}>
        <span>View order · {itemCount(lines)}</span>
        <span>{formatSSP(subtotal(lines))}</span>
      </Button>
    </div>
  );
}

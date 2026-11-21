import { DELIVERY_FEE_SSP } from "./restaurant";

export type CartLine = { id: string; name: string; price: number; qty: number };
export type FulfilmentMethod = "delivery" | "pickup";

export type OrderDetails = {
  name: string;
  phone: string;
  method: FulfilmentMethod;
  address?: string;
  payment: "cash" | "mobile-money";
  notes?: string;
};

export function formatSSP(amount: number): string {
  return `SSP ${Math.round(amount).toLocaleString("en-US")}`;
}

export function subtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.qty, 0);
}

export function deliveryFee(lines: CartLine[], method: FulfilmentMethod): number {
  if (lines.length === 0) return 0;
  return method === "delivery" ? DELIVERY_FEE_SSP : 0;
}

export function orderTotal(lines: CartLine[], method: FulfilmentMethod): number {
  return subtotal(lines) + deliveryFee(lines, method);
}

export function itemCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}

export function addLine(lines: CartLine[], item: Omit<CartLine, "qty">): CartLine[] {
  const existing = lines.find((l) => l.id === item.id);
  if (existing) return lines.map((l) => (l.id === item.id ? { ...l, qty: l.qty + 1 } : l));
  return [...lines, { ...item, qty: 1 }];
}

export function setQty(lines: CartLine[], id: string, qty: number): CartLine[] {
  if (qty <= 0) return lines.filter((l) => l.id !== id);
  return lines.map((l) => (l.id === id ? { ...l, qty } : l));
}

export function buildOrderMessage(
  restaurantName: string,
  lines: CartLine[],
  d: OrderDetails,
): string {
  const items = lines.map((l) => `• ${l.qty} × ${l.name} — ${formatSSP(l.price * l.qty)}`);
  const fee = deliveryFee(lines, d.method);
  const parts = [
    `New order for ${restaurantName}`,
    "",
    ...items,
    "",
    `Subtotal: ${formatSSP(subtotal(lines))}`,
    d.method === "delivery" ? `Delivery: ${formatSSP(fee)}` : "Pickup: free",
    `Total: ${formatSSP(orderTotal(lines, d.method))}`,
    "",
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    d.method === "delivery" ? `Deliver to: ${d.address ?? ""}` : "I will pick up the order",
    `Payment: ${d.payment === "cash" ? "Cash" : "Mobile money"} on ${d.method === "delivery" ? "delivery" : "pickup"}`,
  ];
  if (d.notes?.trim()) parts.push(`Notes: ${d.notes.trim()}`);
  return parts.join("\n");
}

export function whatsappOrderUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

import { describe, expect, it } from "vitest";
import {
  addLine,
  buildOrderMessage,
  deliveryFee,
  formatSSP,
  orderTotal,
  setQty,
  whatsappOrderUrl,
} from "./cart";

const jollof = { id: "jollof", name: "Jollof Rice", price: 30000 };
const chai = { id: "chai", name: "Spiced Chai", price: 4000 };

describe("cart", () => {
  it("shows prices in South Sudanese pounds", () => {
    expect(formatSSP(35000)).toBe("SSP 35,000");
  });

  it("adds a flat delivery fee only for delivery orders", () => {
    const lines = addLine(addLine([], jollof), chai);
    expect(orderTotal(lines, "delivery")).toBe(39000);
    expect(orderTotal(lines, "pickup")).toBe(34000);
    expect(deliveryFee([], "delivery")).toBe(0);
  });

  it("increments and removes lines", () => {
    let lines = addLine(addLine([], jollof), jollof);
    expect(lines[0]?.qty).toBe(2);
    lines = setQty(lines, "jollof", 0);
    expect(lines).toHaveLength(0);
  });

  it("builds a WhatsApp message with items, total and pay-on-delivery", () => {
    const lines = addLine([], jollof);
    const msg = buildOrderMessage("Dak Restaurant", lines, {
      name: "Akol",
      phone: "0920 111 222",
      method: "delivery",
      address: "Hai Malakal",
      payment: "mobile-money",
    });
    expect(msg).toContain("1 × Jollof Rice — SSP 30,000");
    expect(msg).toContain("Total: SSP 35,000");
    expect(msg).toContain("Payment: Mobile money on delivery");
    expect(whatsappOrderUrl("211920000000", msg)).toMatch(/^https:\/\/wa\.me\/211920000000\?text=/);
  });
});

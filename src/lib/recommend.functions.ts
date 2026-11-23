import { createServerFn } from "@tanstack/react-start";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";

type Dish = { id: string; name: string; description: string; category: string; price: number };
export type Recommendation = { id: string; reason: string };

export const recommendDishes = createServerFn({ method: "POST" })
  .inputValidator((input: { prefs: string; menu: Dish[] }) => {
    const prefs = String(input.prefs ?? "").trim().slice(0, 500);
    if (!prefs) throw new Error("Tell us what you like first");
    const menu = (input.menu ?? []).slice(0, 80).map((d) => ({
      id: String(d.id).slice(0, 60),
      name: String(d.name).slice(0, 100),
      description: String(d.description).slice(0, 300),
      category: String(d.category).slice(0, 30),
      price: Number(d.price) || 0,
    }));
    return { prefs, menu };
  })
  .handler(async ({ data }): Promise<{ items: Recommendation[]; error?: string }> => {
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "You are a friendly waiter at Dak Restaurant in Juba. Recommend 2-4 dishes from the given menu only, matching the customer's tastes and dietary needs. Never recommend a dish that conflicts with an allergy or diet they mention. Prices are in South Sudanese pounds. Keep each reason to one short sentence.",
        input: `Menu (JSON): ${JSON.stringify(data.menu)}\n\nCustomer says: ${data.prefs}`,
        text: {
          format: {
            type: "json_schema",
            name: "recommendations",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["items"],
              properties: {
                items: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: ["id", "reason"],
                    properties: { id: { type: "string" }, reason: { type: "string" } },
                  },
                },
              },
            },
          },
        },
      });
      let text = "";
      for (const out of res.output ?? []) {
        if (out.type === "message") {
          for (const c of out.content ?? []) if (c.type === "output_text") text += c.text;
        }
      }
      const parsed = JSON.parse(text || "{}") as { items?: Recommendation[] };
      const ids = new Set(data.menu.map((d) => d.id));
      return { items: (parsed.items ?? []).filter((i) => ids.has(i.id)) };
    } catch (err) {
      console.error(err);
      if (err instanceof GatewayError && err.httpStatus === 429)
        return { items: [], error: "Lots of people are asking right now. Try again in a minute." };
      return { items: [], error: "We couldn't get suggestions right now. Please try again." };
    }
  });

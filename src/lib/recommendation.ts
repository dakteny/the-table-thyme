import { z } from "zod";
export const preferenceSchema = z.object({ prefs: z.string().trim().min(1).max(500) });
const resultSchema = z.object({ items: z.array(z.object({ id: z.string(), reason: z.string().max(600) })).max(10) });
export type Recommendation = z.infer<typeof resultSchema>["items"][number];

export function menuOnlyRecommendations(result: unknown, menuIds: string[]): Recommendation[] {
  const parsed = resultSchema.parse(result);
  const allowed = new Set(menuIds);
  const seen = new Set<string>();
  return parsed.items.filter((r) => {
    if (!allowed.has(r.id) || seen.has(r.id)) return false;
    seen.add(r.id);
    return true;
  }).slice(0, 4);
}

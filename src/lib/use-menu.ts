import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MENU, type MenuCategory, type MenuItem } from "./menu";
import { MENU_IMAGES } from "./menu-images";
import type { Tables } from "@/integrations/supabase/types";

export function rowToItem(r: Tables<"menu_items">): MenuItem {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    price: r.price,
    category: r.category as MenuCategory,
    ...(r.image_key && MENU_IMAGES[r.image_key] ? { image: MENU_IMAGES[r.image_key] } : {}),
    ...(r.tag ? { tag: r.tag } : {}),
  };
}

/** Live menu from the database; the built-in menu shows until it loads. */
export function useMenu() {
  return useQuery({
    queryKey: ["menu"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .eq("available", true)
        .order("sort_order");
      if (error) throw error;
      return data.map(rowToItem);
    },
    placeholderData: MENU,
  });
}

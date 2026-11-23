import nyamaChoma from "@/assets/dish-nyama-choma.jpg";
import jollof from "@/assets/dish-jollof.jpg";
import tilapia from "@/assets/dish-tilapia.jpg";
import pilau from "@/assets/dish-pilau.jpg";
import samosa from "@/assets/dish-samosa.jpg";
import injera from "@/assets/dish-injera.jpg";

/** Photos staff can attach to a dish, by key stored in the menu table. */
export const MENU_IMAGES: Record<string, string> = {
  "nyama-choma": nyamaChoma,
  jollof,
  tilapia,
  pilau,
  samosa,
  injera,
};

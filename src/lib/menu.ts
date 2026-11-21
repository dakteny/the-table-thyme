import nyamaChoma from "@/assets/dish-nyama-choma.jpg";
import jollof from "@/assets/dish-jollof.jpg";
import tilapia from "@/assets/dish-tilapia.jpg";
import pilau from "@/assets/dish-pilau.jpg";
import samosa from "@/assets/dish-samosa.jpg";
import injera from "@/assets/dish-injera.jpg";

export type MenuCategory = "Grill" | "Mains" | "Starters" | "Drinks";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number; // SSP
  category: MenuCategory;
  image?: string;
  tag?: string;
};

export const CATEGORIES: MenuCategory[] = ["Grill", "Mains", "Starters", "Drinks"];

// Placeholder prices in South Sudanese pounds.
export const MENU: MenuItem[] = [
  {
    id: "shaiyah",
    name: "Shaiyah Mixed Grill",
    description: "Charcoal-grilled goat and beef, kachumbari, and your choice of kisra or ugali.",
    price: 45000,
    category: "Grill",
    image: nyamaChoma,
    tag: "House favourite",
  },
  {
    id: "nile-tilapia",
    name: "Whole Nile Tilapia",
    description: "Crisp-fried whole fish, sukuma greens, ugali and lemon.",
    price: 40000,
    category: "Grill",
    image: tilapia,
  },
  {
    id: "jollof",
    name: "Jollof Rice & Chicken",
    description: "Smoky tomato rice, flame-grilled chicken leg and sweet fried plantain.",
    price: 30000,
    category: "Mains",
    image: jollof,
  },
  {
    id: "pilau",
    name: "Beef Pilau",
    description: "Slow-cooked spiced rice with tender beef, served with fresh kachumbari.",
    price: 28000,
    category: "Mains",
    image: pilau,
  },
  {
    id: "injera",
    name: "Injera Platter",
    description: "Doro wat chicken stew, lentils and greens on soft injera — made for sharing.",
    price: 50000,
    category: "Mains",
    image: injera,
    tag: "Serves 2",
  },
  {
    id: "kisra-mullah",
    name: "Kisra with Mullah",
    description: "Thin sorghum flatbread with rich okra and dried-meat stew.",
    price: 22000,
    category: "Mains",
  },
  {
    id: "sambusa",
    name: "Beef Sambusa (4 pcs)",
    description: "Golden pastry filled with spiced minced beef, green chilli chutney.",
    price: 12000,
    category: "Starters",
    image: samosa,
  },
  {
    id: "ful",
    name: "Ful Medames",
    description: "Warm fava beans with oil, cumin and fresh bread.",
    price: 10000,
    category: "Starters",
  },
  {
    id: "mandazi",
    name: "Mandazi (5 pcs)",
    description: "Lightly sweet fried dough, cardamom and coconut.",
    price: 6000,
    category: "Starters",
  },
  {
    id: "chai",
    name: "Spiced Chai",
    description: "Black tea brewed with milk, ginger and cardamom.",
    price: 4000,
    category: "Drinks",
  },
  {
    id: "karkade",
    name: "Karkadé (Hibiscus)",
    description: "Chilled hibiscus with a touch of lime.",
    price: 5000,
    category: "Drinks",
  },
  {
    id: "passion",
    name: "Fresh Passion Juice",
    description: "Pressed every morning.",
    price: 6000,
    category: "Drinks",
  },
];

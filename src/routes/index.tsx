import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/components/site/cart-context";
import { CartSheet, MobileOrderBar } from "@/components/site/cart-sheet";
import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { Recommender } from "@/components/site/recommender";
import { MenuSection } from "@/components/site/menu-section";
import { Story } from "@/components/site/story";
import { Visit } from "@/components/site/visit";
import { Footer } from "@/components/site/footer";

const TITLE = "Dak Restaurant — African food delivery in Juba";
const DESCRIPTION =
  "Order charcoal-grilled shaiyah, Nile tilapia, jollof, kisra and more from Dak Restaurant in Juba. Order on WhatsApp, pay cash or mobile money on delivery.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <CartProvider>
      <Header />
      <main>
        <Hero />
        <Recommender />
        <MenuSection />
        <Story />
        <Visit />
      </main>
      <Footer />
      <CartSheet />
      <MobileOrderBar />
      <Toaster position="top-center" theme="dark" />
    </CartProvider>
  );
}

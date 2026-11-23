import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import dakLogo from "@/assets/dak-logo.png";
import { Toaster } from "@/components/ui/sonner";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40">
        <div className="mx-auto flex h-16 max-w-4xl items-center px-5">
          <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-semibold">
            <img src={dakLogo} alt="" width={36} height={36} className="h-9 w-9" />
            Dak <span className="text-primary">Restaurant</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-10">{children}</main>
      <Toaster position="top-center" theme="dark" />
    </div>
  );
}

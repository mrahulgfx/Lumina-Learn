"use client";

import { StoreProvider } from "@/lib/store";
import { ThemeController } from "@/components/theme-controller";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <ThemeController />
      {children}
    </StoreProvider>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Toaster } from "sonner";

import { LifeDropAIChatbot } from "@/components/LifeDropAIChatbot";

export const metadata: Metadata = {
  title: "LifeDrop",
  description: "Every Drop Can Save a Life",
  icons: {
    icon: [{ url: "/faveicon.png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="font-sans font-geist-mono font-poppins font-caveat h-full antialiased"
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
          <Toaster position="top-right" richColors closeButton />
          <LifeDropAIChatbot />
        </ThemeProvider>
      </body>
    </html>
  );
}

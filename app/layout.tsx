
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";
import { SiteChrome } from "@/components/site-chrome";
import { SiteFooter } from "@/components/site-footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata = {
  title: "DocSphere — Healthcare Beyond Boundaries",
  description:
    "Connect with trusted medical specialists, discover the right healthcare services, and manage your healthcare journey — all in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
      style={{ colorScheme: "light" }}
    >
      <body className="flex min-h-screen flex-col bg-background text-foreground selection:bg-cyan-500/25">
        <TooltipProvider>
          <SiteChrome />

          <div className="flex-1">{children}</div>
          <Toaster position="top-right" richColors />

          <SiteFooter />
        </TooltipProvider>
      </body>
    </html>
  );
}

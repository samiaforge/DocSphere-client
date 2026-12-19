
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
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

export default function RootLayout({ children }) {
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
      <body className="min-h-screen bg-background text-foreground selection:bg-cyan-500/25">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}

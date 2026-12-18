import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Navbar } from "@/components/Navbar"
import Footer from "@/components/Footer"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata = {
  title: "DocSphere — Healthcare Beyond Boundaries",
  description:
    "Connect with trusted medical specialists, discover the right healthcare services, and manage your healthcare journey — all in one place.",
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-screen bg-background text-foreground selection:bg-cyan-500/25 selection:text-foreground dark:selection:bg-cyan-400/30 dark:selection:text-cyan-100">
        <ThemeProvider>
          <Navbar />
          {children}
          <Footer/>
        </ThemeProvider>
      
      </body>
    </html>
  )
}

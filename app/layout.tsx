import type { Metadata } from "next"
import { Roboto } from "next/font/google"

import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import "./globals.css"

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
})

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Boot2Root | GDGoC NSEC",
    template: "%s | Boot2Root — GDGoC NSEC",
  },
  description:
    "Four-week hands-on cybersecurity programme organised by Google Developer Groups on Campus (GDGoC), Netaji Subhash Engineering College (NSEC). Free for undergraduate students.",
  keywords: [
    "Boot2Root",
    "GDGoC NSEC",
    "Google Developer Groups on Campus",
    "Netaji Subhash Engineering College",
    "Cybersecurity",
    "OSINT",
    "Web Security",
    "Mini CTF",
    "Beginner Cybersecurity Programme",
  ],
  authors: [{ name: "Google Developer Groups on Campus, NSEC" }],
  creator: "GDGoC NSEC",
  publisher: "GDGoC NSEC",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: appUrl,
    siteName: "Boot2Root — GDGoC NSEC",
    title: "Boot2Root: Four-Week Hands-On Cybersecurity Programme",
    description:
      "Learn cybersecurity fundamentals, OSINT, web security, and compete in an individual Mini CTF. Free for undergraduate students.",
    images: [
      {
        url: "/images/boot2root-banner-16x9.jpg",
        width: 1280,
        height: 720,
        alt: "Boot2Root: 4-Week Hands-On Cybersecurity Programme by GDGoC NSEC",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Boot2Root: Four-Week Hands-On Cybersecurity Programme",
    description:
      "Your first step into cybersecurity. Four weeks of guided sessions, hands-on labs, and a Mini CTF by GDGoC NSEC.",
    images: ["/images/boot2root-banner-16x9.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased font-sans", roboto.variable)}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Google+Sans+Text:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

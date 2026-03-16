import { AppToaster } from "@/components/ui/toast"
import GlobalNavbar from "@/components/GlobalNavbar"
import Footer from "@/components/Footer"

import Script from "next/script"
import GoogleAnalyticsTracker from "@/components/GoogleAnalyticsTracker"
import VisualEditor from "@/components/VisualEditor"

// 1. Importeer de Provider (pas het pad aan als je bestand elders staat)
import { StyleProvider } from "@/context/StyleContext"

import "./globals.css"

export const metadata = {
  title: "Thibaut Vanden Eynden | Portfolio",
  description: "Grafisch Ontwerp & Digitale Media - Class of '26",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="nl">
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
          `}
        </Script>
      </head>

      <body className="antialiased min-h-screen flex flex-col">
        {/* 2. Wikkel ALLES binnen de body in de StyleProvider */}
        <StyleProvider>
          <GoogleAnalyticsTracker />

          <GlobalNavbar />

          <main className="grow pt-24">
            {children}
          </main>

          <Footer />

          {/* De VisualEditor staat nu BINNEN de provider, dus hij kan 'styles' vinden */}
          <VisualEditor />

          <AppToaster />
        </StyleProvider>
      </body>
    </html>
  )
}
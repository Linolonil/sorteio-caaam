import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { ThemeProvider } from "next-themes"
import "@/app/globals.css"

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap"
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap"
})

const siteUrl = "https://sorteio-caaam.vercel.app/" 

export const metadata: Metadata = {
  // --- METADADOS BÁSICOS E SEO ---
  title: {
    default: "Sistema de Sorteio OAB/CAAAM",
    template: "%s | Sorteio OAB/CAAAM",
  },
  description: "Sistema de sorteio online justo e transparente para eventos. Realize sorteios de forma fácil, moderna e auditável com a plataforma da OAB/CAAAM.",
  keywords: ["sorteio", "OAB", "CAAAM", "evento", "prêmios", "sistema online", "sorteio justo", "plataforma de sorteio"],
  
  // --- AUTORIA E PUBLISHER ---
  authors: [{ name: "CAAAM - Caixa de Assistência dos Advogados do Amazonas" }],
  creator: "CAAAM",
  
  // --- FAVICON (Local assets fallbacks for speed & offline compatibility) ---
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },

  // --- OPEN GRAPH ---
  openGraph: {
    title: "Sistema de Sorteio OAB/CAAAM",
    description: "Realize sorteios justos e transparentes para seus eventos de forma moderna e auditável.",
    url: siteUrl,
    siteName: "Sistema de Sorteio OAB/CAAAM",
    locale: "pt_BR",
    type: "website",
  },

  // --- TWITTER CARD ---
  twitter: {
    card: "summary_large_image",
    title: "Sistema de Sorteio OAB/CAAAM",
    description: "Realize sorteios justos e transparentes para seus eventos de forma moderna e auditável.",
  },

  // --- ROBOTS E INDEXAÇÃO ---
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="antialiased font-sans bg-background text-foreground min-h-screen">
        <ThemeProvider 
          attribute="class" 
          defaultTheme="dark" 
          enableSystem={false}
          disableTransitionOnChange
        >
          <main id="app-root">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  )
}


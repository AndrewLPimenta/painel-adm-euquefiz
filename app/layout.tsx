import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/context/auth-context"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

/* =====================
   FONTS
===================== */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
})

/* =====================
   METADATA (WEB + APP)
===================== */
export const metadata: Metadata = {
  title: {
    default: "euquefiz",
    template: "%s | euquefiz",
  },
  description: "Plataforma euquefiz – e-commerce e painel administrativo",
  keywords: ["e-commerce", "admin", "dashboard", "euquefiz"],
  authors: [{ name: "euquefiz" }],

  /* SEO neutro (admin controla indexação por layout próprio) */
  robots: {
    index: true,
    follow: true,
  },

  /* ÍCONES – usados por:
     - Web
     - PWA
     - Tauri (.exe)
  */
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
}

/* =====================
   ROOT LAYOUT
===================== */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        {/* Viewport – seguro para Web + Desktop App */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5"
        />

        {/*
          🔥 FAVICON / APP ICON (ÚNICO LUGAR)
          ----------------------------------
          Arquivos esperados em /public:

          /public
          ├─ favicon.ico            ← ÍCONE PRINCIPAL (WEB + .exe)
          ├─ favicon-32x32.png
          ├─ favicon-16x16.png
          ├─ apple-touch-icon.png
          ├─ favcoin.webp           ← ÍCONE MASTER (1024x1024)

          👉 O .ico DEVE ser gerado a partir do favcoin.webp
        */}

        {/* Preparado para PWA / Tauri (ativar depois) */}
        {/* <link rel="manifest" href="/manifest.json" /> */}
      </head>

      <body className="min-h-screen font-sans antialiased bg-background text-foreground">

        <AuthProvider>

          <ThemeProvider defaultTheme="light">
            {children}
          </ThemeProvider>
          <Toaster
            position="top-right"
            expand={false}
            richColors
            closeButton
          />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}

import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/hermes/theme-provider";
import { PWARegister } from "@/components/hermes/pwa-register";
import { I18nProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Hermes Desktop - AI Agent Workspace",
  description: "Hermes Desktop by Nous Research - Your AI Agent Workspace with chat, skills, agents, and more.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='55,5 25,55 45,55 35,95 75,40 55,40 65,5' fill='%23FFD700'/></svg>",
    apple: "/logo.svg",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Hermes",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFD700",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FFD700" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Hermes" />
        <link rel="apple-touch-icon" href="/logo.svg" />
      </head>
      <body
        className="antialiased bg-background text-foreground"
      >
        <PWARegister>
          <I18nProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              {children}
              <Toaster richColors position="bottom-right" />
            </ThemeProvider>
          </I18nProvider>
        </PWARegister>
      </body>
    </html>
  );
}

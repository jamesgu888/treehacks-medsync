import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://medsync.app"),
  title: "MedSync AI | Post-Discharge Medication Safety",
  description: "AI-powered medication reconciliation that detects drug interactions and clinical risks. Protect patients during care transitions with real OpenFDA and PubMed data.",
  keywords: [
    "medication reconciliation",
    "drug interactions",
    "patient safety",
    "OpenFDA",
    "clinical decision support",
    "healthcare AI",
    "discharge medications",
    "pharmacy",
    "TreeHacks"
  ],
  authors: [{ name: "TreeHacks 2026 Team" }],
  creator: "TreeHacks 2026",
  publisher: "TreeHacks 2026",
  robots: {
    index: true,
    follow: true,
  },
  // Open Graph for social sharing
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://medsync.app",
    siteName: "MedSync AI",
    title: "MedSync AI | AI-Powered Medication Safety",
    description: "Detect dangerous drug interactions before discharge. AI-powered medication reconciliation with real OpenFDA data, PubMed evidence, and clinical recommendations.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MedSync AI - Medication Safety Platform",
      },
    ],
  },
  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "MedSync AI | AI-Powered Medication Safety",
    description: "Detect dangerous drug interactions before discharge. Built at TreeHacks 2026.",
    images: ["/og-image.png"],
    creator: "@treehacks",
  },
  // App icons
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  // Manifest for PWA
  manifest: "/manifest.json",
  // Additional meta
  category: "healthcare",
  applicationName: "MedSync AI",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Preconnect to external APIs for faster loading */}
        <link rel="preconnect" href="https://rxnav.nlm.nih.gov" />
        <link rel="preconnect" href="https://api.fda.gov" />
        <link rel="dns-prefetch" href="https://rxnav.nlm.nih.gov" />
        <link rel="dns-prefetch" href="https://api.fda.gov" />
      </head>
      <body className="antialiased">
        <AuthProvider>
          {/* Skip to main content for accessibility */}
          <a 
            href="#main-content" 
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg"
          >
            Skip to main content
          </a>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

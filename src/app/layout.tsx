import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Script from "next/script";

export const metadata: Metadata = {
  title: "EduTrack — School Management System",
  description: "A comprehensive school management platform for admins, teachers, and parents.",
  manifest: "/manifest.json",
  // iOS Safari PWA meta tags
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "EduTrack",
  },
  // Proper PNG icons for all platforms
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  // Open Graph for share previews
  openGraph: {
    title: "EduTrack — School Management System",
    description: "A comprehensive school management platform.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563eb" },
    { media: "(prefers-color-scheme: dark)",  color: "#1d4ed8" },
  ],
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5, // Allow pinch-zoom (better accessibility, avoid 1 which blocks zoom)
  viewportFit: "cover", // Respect iPhone notch / Dynamic Island
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* iOS-specific PWA meta tags not covered by Next.js metadata API */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="EduTrack" />
        <meta name="application-name" content="EduTrack" />
        <meta name="msapplication-TileColor" content="#2563eb" />
        <meta name="msapplication-TileImage" content="/icons/icon-144x144.png" />
        {/* Splash screens for iOS (optional — add real ones for production) */}
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-192x192.png" />
      </head>
      <body>
        {children}
        {/* Register service worker after page load — no render blocking */}
        <Script src="/register-sw.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}

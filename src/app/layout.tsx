import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import AntdProvider from "@/components/providers/AntdProvider";
import Preloader from "@/components/Preloader";
import ReduxStoreProvider from "@/redux/ReduxStoreProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://trainandmaintain.org";
const OG_IMAGE = `${SITE_URL}/logo.png`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B772B",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Train And Maintain",
    template: "%s | Train And Maintain",
  },
  description:
    "Train And Maintain is a comprehensive ecosystem for managing people and projects effectively.",
  keywords: ["Train And Maintain", "project management", "ecosystem"],
  authors: [{ name: "Train And Maintain", url: SITE_URL }],
  creator: "Train And Maintain",
  publisher: "Train And Maintain",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Train And Maintain",
    title: "Train And Maintain",
    description:
      "A comprehensive ecosystem for managing people and projects effectively.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Train And Maintain" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Train And Maintain",
    description: "A comprehensive ecosystem for managing people and projects.",
    images: [OG_IMAGE],
    creator: "@trainandmaintain",
  },
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/logo.png",
  },
  manifest: "/site.webmanifest",
};

// Organization JSON-LD structured data
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: "Train And Maintain",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  sameAs: ["https://twitter.com/trainandmaintain"],
  description:
    "Train And Maintain is a comprehensive ecosystem for managing people and projects effectively.",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+1-000-000-0000",
    contactType: "customer service",
    email: "info@trainandmaintain.org",
    availableLanguage: "English",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <Script
          id="org-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body className={inter.className}>
        <ReduxStoreProvider>
          <Preloader />
          <AntdProvider>{children}</AntdProvider>
        </ReduxStoreProvider>
      </body>
    </html>
  );
}

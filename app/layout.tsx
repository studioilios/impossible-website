import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const description = "India's AI fitness app. AI coaching, nutrition, rewards and athlete tools, built for Indian bodies and lifestyles.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Impossible AI",
    template: "%s | Impossible AI",
  },
  description,
  applicationName: "Impossible AI",
  openGraph: {
    type: "website",
    siteName: "Impossible AI",
    title: "Impossible AI",
    description,
    url: "/impossible-ai",
    images: [{ url: "/hero.webp", width: 1536, height: 1024, alt: "Impossible AI" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Impossible AI",
    description,
    images: ["/hero.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

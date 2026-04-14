import type { Metadata, Viewport } from "next";
import { Inter, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563eb",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://automateai.vercel.app"
  ),
  title: "AI Automation for Small Business | Save 20+ Hours a Week",
  description:
    "We build custom AI automation systems for small businesses. Lead follow-up, customer support, document processing, and more. Fixed price, delivered in days.",
  keywords: [
    "AI automation",
    "small business automation",
    "lead follow-up",
    "customer support AI",
    "document processing",
    "appointment scheduling",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "AI Automation for Small Business",
    description:
      "Custom AI systems that save you 20+ hours a week. Fixed price, delivered in days.",
    type: "website",
    siteName: "AutomateAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Automation for Small Business | Save 20+ Hours a Week",
    description:
      "Custom AI systems that save you 20+ hours a week. Fixed price, delivered in days.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

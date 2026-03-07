import type { Metadata } from "next";
import { Geist, Noto_Sans_SC, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "src/components/providers";
import {
  defaultOpenGraph,
  defaultTwitter,
  siteDescription,
  siteKeywords,
  siteName,
  siteUrl,
} from "src/lib/seo";
import { cn } from "src/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const notoSansSc = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: siteKeywords,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    ...defaultOpenGraph,
    url: "/",
  },
  twitter: defaultTwitter,
  category: "games",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={cn("font-sans", geist.variable)}>
      <body
        className={`${spaceGrotesk.variable} ${notoSansSc.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

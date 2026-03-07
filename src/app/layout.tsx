import type { Metadata } from "next";
import { Geist, Noto_Sans_SC, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "src/components/providers";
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
  title: "FlipOrder",
  description: "一个考验记忆与反应速度的数字翻牌游戏。",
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

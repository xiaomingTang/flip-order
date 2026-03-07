import type { Metadata } from "next";
import {
  defaultOpenGraph,
  defaultTwitter,
  siteName,
  siteUrl,
} from "src/lib/seo";

const title = "个人排行榜";
const description =
  "查看 FlipOrder 各个关卡的历史成绩、本地最佳记录与完成时间排行。";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  alternates: {
    canonical: "/leaderboard",
  },
  openGraph: {
    ...defaultOpenGraph,
    title: `${title} | ${siteName}`,
    description,
    url: "/leaderboard",
  },
  twitter: {
    ...defaultTwitter,
    title: `${title} | ${siteName}`,
    description,
  },
};

export default function LeaderboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}

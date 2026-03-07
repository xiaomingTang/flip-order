const fallbackSiteUrl = "https://flip-order.vercel.app/";

function normalizeSiteUrl(rawUrl: string | undefined) {
  if (!rawUrl) {
    return new URL(fallbackSiteUrl);
  }

  try {
    return new URL(rawUrl);
  } catch {
    return new URL(fallbackSiteUrl);
  }
}

export const siteName = "FlipOrder";
export const siteDescription =
  "FlipOrder 是一个考验记忆、观察与反应速度的数字翻牌游戏，玩家需要在限时预览后按顺序翻开所有数字卡片。";
export const siteKeywords = [
  "FlipOrder",
  "记忆游戏",
  "数字翻牌",
  "反应速度游戏",
  "排行榜",
  "Next.js 游戏",
];

export const siteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
export const siteOrigin = siteUrl.origin;

export const defaultOpenGraph = {
  type: "website" as const,
  locale: "zh_CN",
  siteName,
  title: siteName,
  description: siteDescription,
};

export const defaultTwitter = {
  card: "summary_large_image" as const,
  title: siteName,
  description: siteDescription,
};

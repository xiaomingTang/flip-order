# FlipOrder

FlipOrder 是一个 Web 记忆与反应速度游戏。

## 游戏规则

1. 屏幕会展示 1 到 N 的数字卡片，并随机打乱位置。
2. 展示 K 秒后，所有卡片统一翻成背面。
3. 玩家必须按照 1 → 2 → 3 → … → N 的顺序依次点击卡片。
4. 点击正确时，卡片保持翻开。
5. 点击错误时，所有已翻开的卡片会重新盖上，顺序重置为从 1 开始，但卡片位置不改变。
6. 目标是在最短时间内完成整局翻牌。

## 主要功能

- 多个难度关卡，可调整卡片数量 N 和展示秒数 K。
- 本地计时与历史成绩保存，成绩精确展示到 0.01 秒。
- 使用 localStorage 保存用户名、最佳成绩和完整历史记录。
- 新纪录弹窗提示，未设置用户名时可直接录入或取消。
- 独立个人排行榜页面，按关卡查看个人成绩。

## 技术栈

- Next.js App Router
- React 19
- Zustand
- @ebay/nice-modal-react
- Tailwind CSS 4

## 本地开发

```bash
pnpm install
pnpm dev
```

默认访问 http://localhost:3000。

如果要让 SEO 中的 canonical、sitemap 和 Open Graph URL 指向正式域名，请在部署环境中设置 NEXT_PUBLIC_SITE_URL，例如 https://your-domain.com。

## 可用脚本

```bash
pnpm dev
pnpm build
pnpm lint
```

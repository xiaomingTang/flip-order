export type LevelConfig = {
  id: string;
  label: string;
  order: number;
  cardCount: number;
  previewSeconds: number;
  summary: string;
};

export const LEVELS: LevelConfig[] = [
  {
    cardCount: 4,
    id: "warmup",
    label: "1",
    order: 1,
    previewSeconds: 4,
    summary: "4 张卡片，先熟悉规则和点击节奏。",
  },
  {
    cardCount: 5,
    id: "focus",
    label: "2",
    order: 2,
    previewSeconds: 4.2,
    summary: "卡片略增，但保留更充足的观察时间。",
  },
  {
    cardCount: 6,
    id: "rush",
    label: "3",
    order: 3,
    previewSeconds: 4,
    summary: "开始进入标准节奏，需要更稳定的记忆。",
  },
  {
    cardCount: 6,
    id: "master",
    label: "4",
    order: 4,
    previewSeconds: 3.4,
    summary: "维持卡片数量，缩短展示时间，提升反应压力。",
  },
  {
    cardCount: 8,
    id: "level-5",
    label: "5",
    order: 5,
    previewSeconds: 3.8,
    summary: "版面更大，但先给你更合理的观察窗口。",
  },
  {
    cardCount: 8,
    id: "level-6",
    label: "6",
    order: 6,
    previewSeconds: 3.1,
    summary: "在相同版面下压缩观察时间，考验记忆稳定性。",
  },
  {
    cardCount: 10,
    id: "level-7",
    label: "7",
    order: 7,
    previewSeconds: 3.4,
    summary: "卡片继续增加，同时保留足够但不宽松的预览时间。",
  },
  {
    cardCount: 10,
    id: "level-8",
    label: "8",
    order: 8,
    previewSeconds: 2.8,
    summary: "当前最高难度，需要更快完成位置编码与顺序回忆。",
  },
];

export const DEFAULT_LEVEL_ID = LEVELS[0].id;

export function getLevelById(id: string) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}

export function getLevelIndexById(id: string) {
  return LEVELS.findIndex((level) => level.id === id);
}

export function getNextLevelById(id: string) {
  const levelIndex = getLevelIndexById(id);

  if (levelIndex < 0) {
    return null;
  }

  return LEVELS[levelIndex + 1] ?? null;
}

export function formatLevelName(level: LevelConfig) {
  return `第 ${level.order} 关`;
}

export function formatDuration(durationMs: number) {
  return `${(durationMs / 1000).toFixed(2)}s`;
}

export function formatPlayerName(name: string | null | undefined) {
  return name?.trim() ? name : "未命名玩家";
}

export function formatDateTime(dateText: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    second: "2-digit",
  }).format(new Date(dateText));
}

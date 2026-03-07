"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "src/components/ui/button";
import {
  formatDateTime,
  formatDuration,
  formatLevelName,
  formatPlayerName,
  getLevelById,
  getLevelIndexById,
  LEVELS,
} from "src/lib/game-config";
import { useFlipOrderStore } from "src/store/flip-order-store";

export default function LeaderboardPage() {
  const hasHydrated = useFlipOrderStore((state) => state.hasHydrated);
  const highestUnlockedLevelId = useFlipOrderStore(
    (state) => state.highestUnlockedLevelId,
  );
  const records = useFlipOrderStore((state) => state.records);
  const [selectedLevelId, setSelectedLevelId] = useState(
    highestUnlockedLevelId,
  );

  const highestUnlockedLevelIndex = getLevelIndexById(highestUnlockedLevelId);
  const selectedLevel = getLevelById(selectedLevelId);
  const selectedLevelRecords = records
    .filter((record) => record.levelId === selectedLevel.id)
    .sort((left, right) => left.durationMs - right.durationMs);

  if (!hasHydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
        <div className="glass-panel rounded-4xl px-8 py-10 text-center text-base text-stone-600">
          正在加载排行榜…
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <section className="glass-panel rounded-[36px] px-6 py-6 sm:px-8 sm:py-8">
        <h1 className="text-4xl font-semibold tracking-tight text-stone-900 mb-3">
          个人排行榜
        </h1>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-2xl text-base leading-7 text-stone-700">
            所有成绩都保存在浏览器 localStorage
            中。每个关卡按完成时间升序展示，便于查看个人最佳与历史波动。
          </p>

          <Button asChild>
            <Link className="w-fit" href="/">
              返回游戏首页
            </Link>
          </Button>
        </div>
      </section>

      <section className="mt-6 space-y-6">
        <div className="glass-panel rounded-4xl p-6">
          <div className="flex flex-wrap gap-3">
            {LEVELS.map((level) => {
              const isUnlocked =
                getLevelIndexById(level.id) <= highestUnlockedLevelIndex;

              return (
                <Button
                  className={
                    level.id === selectedLevel.id
                      ? "bg-stone-900 text-stone-50 hover:bg-stone-800"
                      : isUnlocked
                        ? "bg-white/70 text-stone-700 hover:bg-white"
                        : "bg-stone-200/70 text-stone-400 hover:bg-stone-200/70"
                  }
                  disabled={!isUnlocked}
                  key={level.id}
                  onClick={() => setSelectedLevelId(level.id)}
                  size="sm"
                  type="button"
                  variant={level.id === selectedLevel.id ? "secondary" : "chip"}
                >
                  {level.label}
                </Button>
              );
            })}
          </div>
        </div>

        <article className="glass-panel rounded-4xl p-6">
          <div className="flex items-start justify-between gap-4 border-b border-stone-900/10 pb-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-stone-500">
                {selectedLevel.cardCount} 张卡片 /{" "}
                {selectedLevel.previewSeconds}s 预览
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-stone-900">
                {formatLevelName(selectedLevel)}
              </h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                {selectedLevel.summary}
              </p>
            </div>
            <span className="rounded-full bg-white/75 px-3 py-1 text-sm font-medium text-stone-700">
              {selectedLevelRecords.length} 条成绩
            </span>
          </div>

          <div className="soft-scrollbar mt-5 max-h-130 space-y-3 overflow-y-auto pr-2">
            {selectedLevelRecords.map((record, index) => (
              <div
                className="rounded-3xl border border-stone-900/10 bg-white/72 px-4 py-4"
                key={record.id}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-stone-500">第 {index + 1} 名</p>
                    <h3 className="mt-1 text-lg font-semibold text-stone-900">
                      {formatPlayerName(record.userName)}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-semibold text-(--accent)">
                      {formatDuration(record.durationMs)}
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                      失误 {record.mistakes} 次
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-stone-600 sm:grid-cols-2">
                  <p>开始时间：{formatDateTime(record.startAt)}</p>
                  <p>结束时间：{formatDateTime(record.endAt)}</p>
                </div>
              </div>
            ))}

            {selectedLevelRecords.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-900/12 bg-white/50 px-4 py-6 text-sm text-stone-500">
                这个关卡还没有成绩记录。
              </div>
            ) : null}
          </div>
        </article>
      </section>
    </main>
  );
}

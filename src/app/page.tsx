"use client";

import NiceModal from "@ebay/nice-modal-react";
import { PencilLine } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "ui/button";
import {
  GameResultDialog,
  type GameResultDialogResult,
} from "business/game-result-dialog";
import {
  ManageNameDialog,
  type ManageNameDialogResult,
} from "business/manage-name-dialog";
import {
  PromptNameDialog,
  type PromptNameDialogResult,
} from "business/prompt-name-dialog";
import { useGameFeedback } from "src/hooks/use-game-feedback";
import {
  formatDuration,
  formatLevelName,
  formatPlayerName,
  getLevelById,
  getLevelIndexById,
  getNextLevelById,
  LEVELS,
} from "src/lib/game-config";
import { cn } from "src/lib/utils";
import { useFlipOrderStore } from "src/store/flip-order-store";
import { useMediaQuery } from "src/hooks/use-media-query";

const WRONG_FLIP_DELAY_MS = 780;
const SUCCESS_MODAL_DELAY_MS = 460;
const DEAL_STEP_MS = 110;
const DEAL_SETTLE_MS = 180;
const REVEAL_STEP_MS = 90;
const REVEAL_SETTLE_MS = 140;

type ShuffleState = {
  finalDeck: number[];
  dealt: number[];
  phase: "deal" | "reveal";
  revealed: number[];
};

function wait(durationMs: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, durationMs);
  });
}

function createCardSequence(cardCount: number) {
  return Array.from({ length: cardCount }, (_, index) => index + 1);
}

function createShuffleLayout(cardCount: number, previousLayout: number[]) {
  const layout = Array.from({ length: cardCount }, (_, index) => index);

  for (let index = layout.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const currentValue = layout[index];

    layout[index] = layout[swapIndex];
    layout[swapIndex] = currentValue;
  }

  if (layout.every((slot, index) => slot === previousLayout[index])) {
    const lastIndex = layout.length - 1;
    const previousValue = layout[lastIndex - 1];

    layout[lastIndex - 1] = layout[lastIndex];
    layout[lastIndex] = previousValue;
  }

  return layout;
}

function getGridPosition(index: number, columns: number) {
  return {
    column: index % columns,
    row: Math.floor(index / columns),
  };
}

function getDealOffset(index: number, cardCount: number, columns: number) {
  const rows = Math.ceil(cardCount / columns);
  const targetPosition = getGridPosition(index, columns);
  const centerColumn = (columns - 1) / 2;
  const centerRow = (rows - 1) / 2;

  return {
    xOffset: centerColumn - targetPosition.column,
    yOffset: centerRow - targetPosition.row,
  };
}

function buildDeckFromLayout(cards: number[], layout: number[]) {
  const result = Array.from({ length: cards.length }, () => 0);

  cards.forEach((card, index) => {
    result[layout[index]] = card;
  });

  return result;
}

async function showResultModal(options: {
  description: string;
  title: string;
}) {
  return (await NiceModal.show(GameResultDialog, {
    description: options.description,
    primaryActionLabel: "下一局",
    retryActionLabel: "再试一次",
    secondaryActionLabel: "好的",
    title: options.title,
  })) as GameResultDialogResult | undefined;
}

function useGridColumns(cardCount: number) {
  const isMd = useMediaQuery("(min-width: 768px)");
  if (isMd) {
    return cardCount > 9 ? 4 : 3;
  }

  return 3;
}

export default function Home() {
  const {
    activeStartedAtMs,
    beginGuessing,
    clearUserName,
    deck,
    handleCardClick,
    hasHydrated,
    highestUnlockedLevelId,
    lastResult,
    mistakes,
    previewStartedAtMs,
    records,
    revealed,
    saveUserName,
    selectedLevelId,
    setSelectedLevel,
    startGame,
    status,
    resetAttempt,
    updateRecordUserName,
    userName,
  } = useFlipOrderStore((state) => state);
  const {
    triggerCompleteFeedback,
    triggerCorrectFeedback,
    triggerRecordFeedback,
    triggerSelectionFeedback,
    triggerStartFeedback,
    triggerWrongFeedback,
  } = useGameFeedback();

  const [feedback, setFeedback] = useState<string | null>(null);
  const [isResolvingTurn, setIsResolvingTurn] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [shuffleState, setShuffleState] = useState<ShuffleState | null>(null);
  const [transientFlippedValue, setTransientFlippedValue] = useState<
    number | null
  >(null);
  const boardSectionRef = useRef<HTMLDivElement | null>(null);
  const shuffleRunIdRef = useRef(0);
  const level = getLevelById(selectedLevelId);
  const gridColumns = useGridColumns(level.cardCount);
  const highestUnlockedLevel = getLevelById(highestUnlockedLevelId);
  const highestUnlockedLevelIndex = getLevelIndexById(highestUnlockedLevelId);
  const isShuffleAnimating = shuffleState !== null;
  const shufflePhase = shuffleState?.phase ?? null;
  const bestForLevel = records
    .filter((record) => record.levelId === level.id)
    .sort((left, right) => left.durationMs - right.durationMs)[0];

  useEffect(() => {
    return () => {
      shuffleRunIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (status !== "preview" || !previewStartedAtMs) {
      return;
    }

    const timer = window.setTimeout(() => {
      beginGuessing();
    }, level.previewSeconds * 1000);

    return () => window.clearTimeout(timer);
  }, [beginGuessing, level.previewSeconds, previewStartedAtMs, status]);

  useEffect(() => {
    if (status !== "preview" && status !== "active") {
      return;
    }

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 30);

    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (!feedback) {
      return;
    }

    const timer = window.setTimeout(() => setFeedback(null), 1800);

    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function openNameModal(defaultName?: string) {
    const result = (await NiceModal.show(ManageNameDialog, {
      description:
        "你可以在这里修改或清空当前用户名。这个设置会影响后续新纪录的默认玩家名。",
      initialName: defaultName ?? userName,
      title: "用户名管理",
    })) as ManageNameDialogResult | undefined;

    if (result?.type === "saved") {
      saveUserName(result.name);
      setFeedback(`用户名已更新为 ${result.name}`);
      triggerSelectionFeedback();
    }

    if (result?.type === "cleared") {
      clearUserName();
      setFeedback("已清空保存的用户名。后续纪录将以未命名玩家显示。");
    }
  }

  function scrollBoardIntoView() {
    const boardSection = boardSectionRef.current;

    if (!boardSection) {
      return;
    }

    window.requestAnimationFrame(() => {
      boardSection.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  function handleStartRound(levelId = selectedLevelId) {
    if (isShuffleAnimating) {
      return;
    }

    const nextLevel = getLevelById(levelId);

    if (levelId !== selectedLevelId) {
      setSelectedLevel(levelId);
    }

    setTransientFlippedValue(null);
    setIsResolvingTurn(false);
    triggerStartFeedback();
    scrollBoardIntoView();

    const runId = shuffleRunIdRef.current + 1;

    shuffleRunIdRef.current = runId;

    const sourceCards = createCardSequence(nextLevel.cardCount);
    const identityLayout = sourceCards.map((_, index) => index);
    const finalLayout = createShuffleLayout(sourceCards.length, identityLayout);
    const finalDeck = buildDeckFromLayout(sourceCards, finalLayout);

    setFeedback("卡片发牌中...");
    setShuffleState({
      dealt: [],
      finalDeck,
      phase: "deal",
      revealed: [],
    });

    void (async () => {
      await wait(60);

      if (shuffleRunIdRef.current !== runId) {
        return;
      }

      for (let index = 0; index < finalDeck.length; index += 1) {
        await wait(DEAL_STEP_MS);

        if (shuffleRunIdRef.current !== runId) {
          return;
        }

        setShuffleState((current) => {
          if (!current || current.phase !== "deal") {
            return current;
          }

          return {
            ...current,
            dealt: [...current.dealt, finalDeck[index]],
          };
        });
      }

      await wait(DEAL_SETTLE_MS);

      if (shuffleRunIdRef.current !== runId) {
        return;
      }

      setFeedback("牌面展开中...");
      setShuffleState({
        dealt: finalDeck,
        finalDeck,
        phase: "reveal",
        revealed: [],
      });

      for (let index = 0; index < finalDeck.length; index += 1) {
        await wait(REVEAL_STEP_MS);

        if (shuffleRunIdRef.current !== runId) {
          return;
        }

        setShuffleState((current) => {
          if (!current || current.phase !== "reveal") {
            return current;
          }

          return {
            ...current,
            revealed: [...current.revealed, finalDeck[index]],
          };
        });
      }

      await wait(REVEAL_SETTLE_MS);

      if (shuffleRunIdRef.current !== runId) {
        return;
      }

      setShuffleState(null);
      setFeedback(null);
      startGame(finalDeck);
    })();
  }

  function handleLevelChange(levelId: string) {
    triggerSelectionFeedback();
    setSelectedLevel(levelId);
  }

  function getNextRoundLevelId(
    currentLevelId: string,
    unlockedLevelId?: string | null,
  ) {
    if (unlockedLevelId) {
      return unlockedLevelId;
    }

    const nextLevel = getNextLevelById(currentLevelId);

    if (!nextLevel) {
      return currentLevelId;
    }

    return getLevelIndexById(nextLevel.id) <= highestUnlockedLevelIndex
      ? nextLevel.id
      : currentLevelId;
  }

  async function handlePick(value: number) {
    if (isResolvingTurn) {
      return;
    }

    const result = handleCardClick(value);

    if (result.type === "wrong") {
      setIsResolvingTurn(true);
      setTransientFlippedValue(value);
      triggerWrongFeedback();
      setFeedback("点错了，顺序已重置，请重新从 1 开始。");

      window.setTimeout(() => {
        resetAttempt();
        setTransientFlippedValue(null);
        setIsResolvingTurn(false);
      }, WRONG_FLIP_DELAY_MS);

      return;
    }

    if (result.type === "correct") {
      triggerCorrectFeedback();
      return;
    }

    if (result.type !== "finished") {
      return;
    }

    triggerCorrectFeedback();
    setNow(Date.now());
    setFeedback(`完成挑战，用时 ${formatDuration(result.record.durationMs)}`);
    await wait(SUCCESS_MODAL_DELAY_MS);

    if (!result.isNewRecord) {
      triggerCompleteFeedback();
      const successResult = await showResultModal({
        description: `${formatPlayerName(userName)} 在 ${result.record.levelLabel} 以 ${formatDuration(result.record.durationMs)} 完成挑战，失误 ${result.record.mistakes} 次。${result.unlockedLevelId ? ` 已解锁 ${formatLevelName(getLevelById(result.unlockedLevelId))}。` : ""}`,
        title: "挑战成功",
      });

      if (successResult?.type === "next-round") {
        handleStartRound(
          getNextRoundLevelId(result.record.levelId, result.unlockedLevelId),
        );
      }

      if (successResult?.type === "retry-round") {
        handleStartRound();
      }

      return;
    }

    triggerRecordFeedback();

    let recordDisplayName = formatPlayerName(
      userName || result.record.userName,
    );

    if (!userName) {
      const promptResult = (await NiceModal.show(PromptNameDialog, {
        description: `你在 ${result.record.levelLabel} 刷新了个人最佳：${formatDuration(result.record.durationMs)}。输入用户名后，这条纪录会被保存在排行榜中。`,
        title: "你达成了新纪录",
      })) as PromptNameDialogResult | undefined;

      if (promptResult?.type === "saved") {
        saveUserName(promptResult.name);
        updateRecordUserName(result.record.id, promptResult.name);
        recordDisplayName = formatPlayerName(promptResult.name);
      }
    }

    const recordResult = await showResultModal({
      description: `${recordDisplayName} 在 ${result.record.levelLabel} 以 ${formatDuration(result.record.durationMs)} 完成挑战，失误 ${result.record.mistakes} 次。${result.unlockedLevelId ? ` 已解锁 ${formatLevelName(getLevelById(result.unlockedLevelId))}。` : ""}`,
      title: "恭喜你达成新纪录",
    });

    if (recordResult?.type === "next-round") {
      handleStartRound(
        getNextRoundLevelId(result.record.levelId, result.unlockedLevelId),
      );
    }

    if (recordResult?.type === "retry-round") {
      handleStartRound();
    }
  }

  const elapsedMs =
    status === "finished"
      ? (lastResult?.durationMs ?? 0)
      : status === "active" && activeStartedAtMs
        ? now - activeStartedAtMs
        : 0;

  const previewRemainingSeconds =
    status === "preview" && previewStartedAtMs
      ? Math.max(0, level.previewSeconds - (now - previewStartedAtMs) / 1000)
      : 0;

  if (!hasHydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
        <div className="glass-panel animate-pulse-ring rounded-4xl px-8 py-10 text-center text-base text-stone-600">
          正在加载本地成绩与用户数据…
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <section className="glass-panel rounded-[36px] px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex justify-between items-start mb-4">
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-stone-900">
            FlipOrder
          </h1>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <p className="text-sm font-medium text-stone-900">
              {formatPlayerName(userName)}
            </p>
            <Button
              aria-label="编辑用户名"
              className="text-stone-900"
              onClick={() => openNameModal(userName)}
              size="icon"
              type="button"
              variant="outline"
            >
              <PencilLine />
            </Button>
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-2xl text-base leading-7 text-stone-700 sm:text-lg">
            先记住被打乱的数字位置，倒计时结束后卡片会全部翻面。你需要按 1 到{" "}
            {level.cardCount} 的顺序翻开它们，任何一次点错都会让进度清零。
          </p>

          <Button asChild>
            <Link className="w-fit" href="/leaderboard">
              查看个人排行榜
            </Link>
          </Button>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel rounded-[36px] p-5 sm:p-7">
          <div className="flex flex-col gap-5 border-b border-stone-900/10 pb-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap gap-3">
                  {LEVELS.map((item) => {
                    const isUnlocked =
                      getLevelIndexById(item.id) <= highestUnlockedLevelIndex;

                    return (
                      <Button
                        className={cn(
                          "px-4",
                          item.id === level.id
                            ? "bg-stone-900 text-stone-50 hover:bg-stone-800"
                            : isUnlocked
                              ? "bg-white/70 text-stone-700 hover:bg-white"
                              : "bg-stone-200/70 text-stone-400 hover:bg-stone-200/70",
                        )}
                        key={item.id}
                        onClick={() => handleLevelChange(item.id)}
                        size="sm"
                        type="button"
                        variant={item.id === level.id ? "secondary" : "chip"}
                        disabled={!isUnlocked || isShuffleAnimating}
                      >
                        {item.label}
                      </Button>
                    );
                  })}
                </div>
                <h2 className="mt-2 text-2xl font-semibold text-stone-900">
                  {formatLevelName(level)}
                </h2>
                <p className="mt-2 text-sm leading-6 text-stone-600">
                  {level.summary}
                </p>
              </div>
              <Button
                className="whitespace-nowrap"
                disabled={isShuffleAnimating}
                onClick={() => handleStartRound()}
                type="button"
              >
                {shufflePhase === "deal"
                  ? "发牌中..."
                  : shufflePhase === "reveal"
                    ? "展示中..."
                    : status === "idle" || status === "finished"
                      ? "开始新一局"
                      : "重新开始"}
              </Button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <article className="stat-chip rounded-3xl px-4 py-4">
              <p className="text-sm text-stone-500">卡片数量</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">
                {level.cardCount}
              </p>
            </article>
            <article className="stat-chip rounded-3xl px-4 py-4">
              <p className="text-sm text-stone-500">展示秒数</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">
                {level.previewSeconds}s
              </p>
            </article>
            <article className="stat-chip rounded-3xl px-4 py-4">
              <p className="text-sm text-stone-500">失误次数</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">
                {mistakes}
              </p>
            </article>
            <article className="stat-chip rounded-3xl px-4 py-4">
              <p className="text-sm text-stone-500">计时</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">
                {shufflePhase === "deal"
                  ? "发牌中"
                  : shufflePhase === "reveal"
                    ? "展开中"
                    : status === "preview"
                      ? `${previewRemainingSeconds.toFixed(1)}s`
                      : formatDuration(elapsedMs)}
              </p>
            </article>
          </div>

          <div ref={boardSectionRef}>
            {shufflePhase === "deal" && shuffleState ? (
              <div
                className={`deal-stage mt-6 ${feedback ? "animate-pulse-ring" : ""}`}
                style={{
                  gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
                }}
              >
                {shuffleState.finalDeck.map((value, index) => {
                  const isDealt = shuffleState.dealt.includes(value);
                  const { xOffset, yOffset } = getDealOffset(
                    index,
                    shuffleState.finalDeck.length,
                    gridColumns,
                  );

                  return (
                    <div
                      className="deal-card aspect-square"
                      key={`deal-${value}`}
                      style={{
                        opacity: isDealt ? 1 : 0,
                        transform: isDealt
                          ? "translate3d(0, 0, 0) scale(1)"
                          : `translate3d(calc(${xOffset} * (100% + var(--deal-gap))), calc(${yOffset} * (100% + var(--deal-gap))), 0) scale(0.82)`,
                        zIndex: isDealt
                          ? shuffleState.finalDeck.length - index
                          : shuffleState.finalDeck.length + 2,
                      }}
                    >
                      <div className="deal-card-surface px-2 py-3 text-stone-50 shadow-[0_16px_32px_rgba(61,33,17,0.18)]">
                        <span className="block text-sm text-current/70">
                          FLIP
                        </span>
                        <span className="mt-3 block text-4xl sm:text-5xl">
                          ?
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : shufflePhase === "reveal" && shuffleState ? (
              <div
                className={`mt-6 grid gap-3 sm:gap-4 ${feedback ? "animate-pulse-ring" : ""}`}
                style={{
                  gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
                }}
              >
                {shuffleState.finalDeck.map((value) => {
                  const isOpen = shuffleState.revealed.includes(value);

                  return (
                    <div
                      aria-hidden="true"
                      className="board-card board-card-reveal aspect-square border border-stone-900/10 bg-transparent p-0 shadow-[0_16px_32px_rgba(61,33,17,0.08)]"
                      data-open={isOpen}
                      key={`reveal-${value}`}
                    >
                      <span className="board-card-inner">
                        <span className="board-card-face board-card-face-back px-2 py-3 text-stone-50">
                          <span className="block text-sm text-current/70">
                            FLIP
                          </span>
                          <span className="mt-3 block text-4xl sm:text-5xl">
                            ?
                          </span>
                        </span>
                        <span className="board-card-face board-card-face-front border border-stone-900/10 bg-white px-2 py-3 text-stone-900">
                          <span className="block text-sm text-current/70">
                            OPEN
                          </span>
                          <span className="mt-3 block text-4xl sm:text-5xl">
                            {value}
                          </span>
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={`mt-6 grid gap-3 sm:gap-4 ${feedback ? "animate-pulse-ring" : ""}`}
                style={{
                  gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
                }}
              >
                {(deck.length > 0
                  ? deck
                  : Array.from(
                      { length: level.cardCount },
                      (_, index) => index + 1,
                    )
                ).map((value) => {
                  const isOpen =
                    status === "preview" ||
                    revealed.includes(value) ||
                    transientFlippedValue === value ||
                    status === "finished";

                  return (
                    <Button
                      aria-label={`卡片 ${value}`}
                      className={cn(
                        "board-card group aspect-square h-auto rounded-(--card-radius) border border-stone-900/10 bg-transparent p-0 shadow-[0_16px_32px_rgba(61,33,17,0.08)]",
                        status === "active" && !isOpen && !isResolvingTurn
                          ? "hover:bg-transparent hover:shadow-[0_20px_36px_rgba(61,33,17,0.18)]"
                          : "hover:bg-transparent",
                        transientFlippedValue === value
                          ? "board-card-shake"
                          : "",
                      )}
                      data-open={isOpen}
                      disabled={
                        status !== "active" || isOpen || isResolvingTurn
                      }
                      key={value}
                      onClick={() => handlePick(value)}
                      type="button"
                      variant="ghost"
                    >
                      <span className="board-card-inner">
                        <span className="board-card-face board-card-face-back px-2 py-3 text-stone-50">
                          <span className="block text-sm text-current/70">
                            FLIP
                          </span>
                          <span className="mt-3 block text-4xl sm:text-5xl">
                            ?
                          </span>
                        </span>
                        <span className="board-card-face board-card-face-front border border-stone-900/10 bg-white px-2 py-3 text-stone-900">
                          <span className="block text-sm text-current/70">
                            OPEN
                          </span>
                          <span className="mt-3 block text-4xl sm:text-5xl">
                            {value}
                          </span>
                        </span>
                      </span>
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <section className="glass-panel rounded-[36px] p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-stone-500">
              规则速览
            </p>
            <div className="mt-4 space-y-4 text-sm leading-7 text-stone-700">
              <p>1. 开局会先展示全部数字，倒计时结束后统一翻面。</p>
              <p>2. 你必须按 1 → 2 → 3 的顺序点击，点对后卡片会保持翻开。</p>
              <p>
                3. 只要点错一次，本局已翻开的卡片会全部盖回去，进度重置到 1。
              </p>
            </div>
          </section>

          <section className="glass-panel rounded-[36px] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-stone-500">
                  当前关卡最佳
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-stone-900">
                  {bestForLevel
                    ? formatDuration(bestForLevel.durationMs)
                    : "暂无纪录"}
                </h3>
              </div>
              {bestForLevel ? (
                <span className="rounded-full bg-(--accent-soft)/40 px-3 py-1 text-sm font-medium text-stone-900">
                  {formatPlayerName(bestForLevel.userName)}
                </span>
              ) : null}
            </div>

            <div className="mt-4 space-y-3 text-sm text-stone-600">
              <p>
                最近完成：
                {lastResult ? formatDuration(lastResult.durationMs) : "还没有"}
              </p>
              <p>保存用户名：{userName ? userName : "未设置"}</p>
              <p>历史成绩数：{records.length}</p>
              <p>当前进度：{formatLevelName(highestUnlockedLevel)}</p>
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}

"use client";

import {
  DEFAULT_LEVEL_ID,
  formatLevelName,
  getLevelById,
  getLevelIndexById,
  getNextLevelById,
} from "src/lib/game-config";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type GameStatus = "idle" | "preview" | "active" | "finished";

export type RecordEntry = {
  id: string;
  userName: string | null;
  levelId: string;
  levelLabel: string;
  cardCount: number;
  previewSeconds: number;
  startAt: string;
  endAt: string;
  durationMs: number;
  mistakes: number;
};

type ClickResult =
  | { type: "ignored" }
  | { type: "wrong" }
  | { type: "correct" }
  | {
      type: "finished";
      record: RecordEntry;
      isNewRecord: boolean;
      previousBestMs: number | null;
      unlockedLevelId: string | null;
    };

type FlipOrderState = {
  selectedLevelId: string;
  highestUnlockedLevelId: string;
  userName: string;
  records: RecordEntry[];
  status: GameStatus;
  deck: number[];
  revealed: number[];
  nextNumber: number;
  mistakes: number;
  previewStartedAtMs: number | null;
  activeStartedAtMs: number | null;
  activeStartedPerfMs: number | null;
  lastResult: RecordEntry | null;
  hasHydrated: boolean;
  setHydrated: (value: boolean) => void;
  normalizeProgress: () => void;
  setSelectedLevel: (levelId: string) => void;
  saveUserName: (name: string) => void;
  clearUserName: () => void;
  updateRecordUserName: (recordId: string, userName: string) => void;
  startGame: (initialDeck?: number[]) => void;
  resetAttempt: () => void;
  beginGuessing: () => void;
  handleCardClick: (value: number) => ClickResult;
};

function normalizeUserName(name: string) {
  return name.trim();
}

function shuffleDeck(cardCount: number) {
  const deck = Array.from({ length: cardCount }, (_, index) => index + 1);

  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const currentValue = deck[index];

    deck[index] = deck[swapIndex];
    deck[swapIndex] = currentValue;
  }

  return deck;
}

function isSameDeck(left: number[], right: number[]) {
  if (left.length !== right.length) {
    return false;
  }

  return left.every((value, index) => value === right[index]);
}

function createShuffledDeck(cardCount: number, previousDeck: number[] = []) {
  if (cardCount <= 1) {
    return shuffleDeck(cardCount);
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const deck = shuffleDeck(cardCount);

    if (!isSameDeck(deck, previousDeck)) {
      return deck;
    }
  }

  const fallbackDeck = [...previousDeck];

  if (fallbackDeck.length === cardCount) {
    const lastIndex = fallbackDeck.length - 1;
    const previousValue = fallbackDeck[lastIndex - 1];

    fallbackDeck[lastIndex - 1] = fallbackDeck[lastIndex];
    fallbackDeck[lastIndex] = previousValue;

    return fallbackDeck;
  }

  return shuffleDeck(cardCount);
}

function getBestDuration(records: RecordEntry[], levelId: string) {
  const durations = records
    .filter((record) => record.levelId === levelId)
    .map((record) => record.durationMs);

  if (durations.length === 0) {
    return null;
  }

  return Math.min(...durations);
}

function createRecordId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getSafeLevelId(levelId: string | undefined) {
  return getLevelIndexById(levelId ?? "") >= 0
    ? (levelId ?? DEFAULT_LEVEL_ID)
    : DEFAULT_LEVEL_ID;
}

export const useFlipOrderStore = create<FlipOrderState>()(
  persist(
    (set, get) => ({
      activeStartedAtMs: null,
      activeStartedPerfMs: null,
      deck: [],
      hasHydrated: false,
      highestUnlockedLevelId: DEFAULT_LEVEL_ID,
      lastResult: null,
      mistakes: 0,
      nextNumber: 1,
      previewStartedAtMs: null,
      records: [],
      revealed: [],
      selectedLevelId: DEFAULT_LEVEL_ID,
      status: "idle",
      userName: "",
      setHydrated: (value) => set({ hasHydrated: value }),
      normalizeProgress: () => {
        const state = get();
        const highestUnlockedLevelId = getSafeLevelId(
          state.highestUnlockedLevelId,
        );
        const selectedLevelId = getSafeLevelId(state.selectedLevelId);
        const highestUnlockedIndex = getLevelIndexById(highestUnlockedLevelId);
        const selectedLevelIndex = getLevelIndexById(selectedLevelId);

        set({
          highestUnlockedLevelId,
          selectedLevelId:
            selectedLevelIndex > highestUnlockedIndex
              ? highestUnlockedLevelId
              : selectedLevelId,
        });
      },
      setSelectedLevel: (levelId) =>
        set((state) => {
          const selectedLevelIndex = getLevelIndexById(levelId);
          const highestUnlockedIndex = getLevelIndexById(
            state.highestUnlockedLevelId,
          );

          if (
            selectedLevelIndex < 0 ||
            selectedLevelIndex > highestUnlockedIndex
          ) {
            return state;
          }

          return {
            activeStartedAtMs: null,
            activeStartedPerfMs: null,
            deck: [],
            lastResult: null,
            mistakes: 0,
            nextNumber: 1,
            previewStartedAtMs: null,
            revealed: [],
            selectedLevelId: levelId,
            status: "idle",
          };
        }),
      saveUserName: (name) => set({ userName: normalizeUserName(name) }),
      clearUserName: () => set({ userName: "" }),
      updateRecordUserName: (recordId, userName) =>
        set((state) => ({
          records: state.records.map((record) =>
            record.id === recordId
              ? { ...record, userName: normalizeUserName(userName) }
              : record,
          ),
        })),
      startGame: (initialDeck) => {
        const level = getLevelById(get().selectedLevelId);
        const previousDeck = get().deck;
        const nextDeck =
          initialDeck && initialDeck.length === level.cardCount
            ? initialDeck
            : createShuffledDeck(level.cardCount, previousDeck);

        set({
          activeStartedAtMs: null,
          activeStartedPerfMs: null,
          deck: nextDeck,
          lastResult: null,
          mistakes: 0,
          nextNumber: 1,
          previewStartedAtMs: Date.now(),
          revealed: [],
          status: "preview",
        });
      },
      resetAttempt: () =>
        set({
          nextNumber: 1,
          revealed: [],
        }),
      beginGuessing: () => {
        if (get().status !== "preview") {
          return;
        }

        set({
          activeStartedAtMs: Date.now(),
          activeStartedPerfMs: performance.now(),
          status: "active",
        });
      },
      handleCardClick: (value) => {
        const state = get();

        if (state.status !== "active" || state.revealed.includes(value)) {
          return { type: "ignored" };
        }

        if (value !== state.nextNumber) {
          set({
            mistakes: state.mistakes + 1,
          });

          return { type: "wrong" };
        }

        const level = getLevelById(state.selectedLevelId);
        const revealed = [...state.revealed, value];

        if (value !== level.cardCount) {
          set({
            nextNumber: state.nextNumber + 1,
            revealed,
          });

          return { type: "correct" };
        }

        const endedAt = Date.now();
        const durationMs = Math.round(
          performance.now() - (state.activeStartedPerfMs ?? performance.now()),
        );
        const record: RecordEntry = {
          cardCount: level.cardCount,
          durationMs,
          endAt: new Date(endedAt).toISOString(),
          id: createRecordId(),
          levelId: level.id,
          levelLabel: formatLevelName(level),
          mistakes: state.mistakes,
          previewSeconds: level.previewSeconds,
          startAt: new Date(state.activeStartedAtMs ?? endedAt).toISOString(),
          userName: state.userName || null,
        };
        const previousBestMs = getBestDuration(state.records, level.id);
        const isNewRecord =
          previousBestMs === null || durationMs < previousBestMs;
        const unlockedLevel =
          getLevelIndexById(level.id) ===
          getLevelIndexById(state.highestUnlockedLevelId)
            ? getNextLevelById(level.id)
            : null;

        set({
          highestUnlockedLevelId:
            unlockedLevel?.id ?? state.highestUnlockedLevelId,
          lastResult: record,
          nextNumber: level.cardCount + 1,
          records: [record, ...state.records],
          revealed,
          status: "finished",
        });

        return {
          isNewRecord,
          previousBestMs,
          record,
          type: "finished",
          unlockedLevelId: unlockedLevel?.id ?? null,
        };
      },
    }),
    {
      migrate: (persistedState) => {
        const state = persistedState as {
          highestUnlockedLevelId?: string;
          records?: RecordEntry[];
          selectedLevelId?: string;
          userName?: string;
        };
        const selectedLevelId = getSafeLevelId(state.selectedLevelId);

        return {
          highestUnlockedLevelId: getSafeLevelId(
            state.highestUnlockedLevelId ?? selectedLevelId,
          ),
          records: state.records ?? [],
          selectedLevelId,
          userName: state.userName ?? "",
        };
      },
      name: "flip-order-storage",
      onRehydrateStorage: () => (state) => {
        state?.normalizeProgress();
        state?.setHydrated(true);
      },
      partialize: (state) => ({
        highestUnlockedLevelId: state.highestUnlockedLevelId,
        records: state.records,
        selectedLevelId: state.selectedLevelId,
        userName: state.userName,
      }),
      storage: createJSONStorage(() => localStorage),
      version: 2,
    },
  ),
);

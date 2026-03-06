"use client";

import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { useState } from "react";

type RecordModalProps = {
  title: string;
  description: string;
  mode: "prompt-name" | "result" | "manage-name";
  initialName?: string;
  primaryActionLabel?: string;
  retryActionLabel?: string;
  secondaryActionLabel?: string;
};

export const RecordModal = NiceModal.create<RecordModalProps>(
  ({
    description,
    initialName = "",
    mode,
    primaryActionLabel,
    retryActionLabel,
    secondaryActionLabel,
    title,
  }) => {
    const modal = useModal();
    const [draftName, setDraftName] = useState(initialName);
    const canSubmitName = Boolean(draftName.trim());

    function getDismissResult() {
      return {
        type: mode === "result" ? "closed" : "cancelled",
      } as { type: "cancelled" } | { type: "closed" };
    }

    async function closeWith(
      result:
        | { type: "saved"; name: string }
        | { type: "cancelled" }
        | { type: "cleared" }
        | { type: "closed" },
    ) {
      modal.resolve(result);
      await modal.hide();
      modal.remove();
    }

    async function closeResult(
      result:
        | { type: "next-round" }
        | { type: "retry-round" }
        | { type: "acknowledged" },
    ) {
      modal.resolve(result);
      await modal.hide();
      modal.remove();
    }

    async function handleDismiss() {
      await closeWith(getDismissResult());
    }

    async function handleNameSubmit(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();

      if (!canSubmitName) {
        return;
      }

      await closeWith({ type: "saved", name: draftName.trim() });
    }

    if (!modal.visible) {
      return null;
    }

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
        {mode === "result" ? (
          <div className="absolute inset-0 bg-stone-950/42 backdrop-blur-sm" />
        ) : (
          <button
            aria-label="关闭弹窗"
            className="absolute inset-0 bg-stone-950/42 backdrop-blur-sm"
            onClick={handleDismiss}
            type="button"
          />
        )}

        <div className="glass-panel relative z-10 w-full max-w-md rounded-4xl p-6 sm:p-7">
          <p className="text-sm uppercase tracking-[0.24em] text-stone-500">
            FlipOrder
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-stone-900">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-700">{description}</p>

          {mode === "prompt-name" || mode === "manage-name" ? (
            <form className="mt-5" onSubmit={handleNameSubmit}>
              <label
                className="mb-2 block text-sm font-medium text-stone-700"
                htmlFor="player-name"
              >
                用户名
              </label>
              <input
                className="w-full rounded-2xl border border-stone-900/12 bg-white/85 px-4 py-3 outline-none transition focus:border-(--accent)"
                id="player-name"
                maxLength={20}
                onChange={(event) => setDraftName(event.target.value)}
                placeholder="输入用户名，可随时跳过"
                value={draftName}
              />
              {mode === "manage-name" ? (
                <p className="mt-3 text-xs leading-6 text-stone-500">
                  修改后的用户名会用于后续新成绩。清空后，后续纪录将显示为未命名玩家。
                </p>
              ) : null}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  className="rounded-full border border-stone-900/10 bg-white/80 px-5 py-3 text-sm font-medium text-stone-900 transition hover:bg-white"
                  onClick={handleDismiss}
                  type="button"
                >
                  取消
                </button>
                {mode === "manage-name" ? (
                  <button
                    className="rounded-full border border-amber-900/10 bg-amber-50 px-5 py-3 text-sm font-medium text-amber-900 transition hover:bg-amber-100"
                    onClick={() => closeWith({ type: "cleared" })}
                    type="button"
                  >
                    清空用户名
                  </button>
                ) : null}
                <button
                  className="rounded-full bg-(--accent) px-5 py-3 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!canSubmitName}
                  type="submit"
                >
                  {mode === "manage-name" ? "更新用户名" : "保存用户名"}
                </button>
              </div>
            </form>
          ) : null}

          {mode === "result" ? (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              {secondaryActionLabel ? (
                <button
                  className="rounded-full border border-stone-900/10 bg-white/80 px-5 py-3 text-sm font-medium text-stone-900 transition hover:bg-white"
                  onClick={() => closeResult({ type: "acknowledged" })}
                  type="button"
                >
                  {secondaryActionLabel}
                </button>
              ) : null}
              {retryActionLabel ? (
                <button
                  className="rounded-full border border-stone-900/10 bg-stone-900/6 px-5 py-3 text-sm font-medium text-stone-900 transition hover:bg-stone-900/10"
                  onClick={() => closeResult({ type: "retry-round" })}
                  type="button"
                >
                  {retryActionLabel}
                </button>
              ) : null}
              {primaryActionLabel ? (
                <button
                  className="rounded-full bg-(--accent) px-5 py-3 text-sm font-semibold text-white transition hover:brightness-105"
                  onClick={() => closeResult({ type: "next-round" })}
                  type="button"
                >
                  {primaryActionLabel}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    );
  },
);

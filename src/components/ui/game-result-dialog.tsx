"use client";

import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Button } from "src/components/ui/button";
import { GameDialogShell } from "src/components/ui/game-dialog-shell";

export type GameResultDialogProps = {
  title: string;
  description: string;
  primaryActionLabel?: string;
  retryActionLabel?: string;
  secondaryActionLabel?: string;
};

export type GameResultDialogResult =
  | { type: "next-round" }
  | { type: "retry-round" }
  | { type: "acknowledged" };

export const GameResultDialog = NiceModal.create<GameResultDialogProps>(
  ({
    description,
    primaryActionLabel,
    retryActionLabel,
    secondaryActionLabel,
    title,
  }) => {
    const modal = useModal();

    async function closeWith(result: GameResultDialogResult) {
      modal.resolve(result);
      await modal.hide();
      modal.remove();
    }

    if (!modal.visible) {
      return null;
    }

    return (
      <GameDialogShell
        description={description}
        onOpenChange={() => {
          void closeWith({ type: "acknowledged" });
        }}
        open={modal.visible}
        title={title}
        footer={
          <>
            {secondaryActionLabel ? (
              <Button
                onClick={() => {
                  void closeWith({ type: "acknowledged" });
                }}
                variant="outline"
              >
                {secondaryActionLabel}
              </Button>
            ) : null}
            {retryActionLabel ? (
              <Button
                onClick={() => {
                  void closeWith({ type: "retry-round" });
                }}
                variant="chip"
              >
                {retryActionLabel}
              </Button>
            ) : null}
            {primaryActionLabel ? (
              <Button
                onClick={() => {
                  void closeWith({ type: "next-round" });
                }}
              >
                {primaryActionLabel}
              </Button>
            ) : null}
          </>
        }
      />
    );
  },
);

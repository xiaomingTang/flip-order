"use client";

import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { useState } from "react";
import { Button } from "src/components/ui/button";
import { GameDialogShell } from "src/components/ui/game-dialog-shell";

export type ManageNameDialogProps = {
  title: string;
  description: string;
  initialName?: string;
};

export type ManageNameDialogResult =
  | { type: "saved"; name: string }
  | { type: "cancelled" }
  | { type: "cleared" };

export const ManageNameDialog = NiceModal.create<ManageNameDialogProps>(
  ({ description, initialName = "", title }) => {
    const modal = useModal();
    const [draftName, setDraftName] = useState(initialName);
    const canSubmitName = Boolean(draftName.trim());

    async function closeWith(result: ManageNameDialogResult) {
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
          void closeWith({ type: "cancelled" });
        }}
        open={modal.visible}
        title={title}
        footer={
          <>
            <Button
              onClick={() => void closeWith({ type: "cancelled" })}
              variant="outline"
            >
              取消
            </Button>
            <Button
              onClick={() => void closeWith({ type: "cleared" })}
              variant="destructive"
            >
              清空用户名
            </Button>
            <Button
              disabled={!canSubmitName}
              form="manage-name-form"
              type="submit"
            >
              更新用户名
            </Button>
          </>
        }
      >
        <form
          className="mt-5"
          id="manage-name-form"
          onSubmit={(event) => {
            event.preventDefault();

            if (!canSubmitName) {
              return;
            }

            void closeWith({ type: "saved", name: draftName.trim() });
          }}
        >
          <label
            className="mb-2 block text-sm font-medium text-stone-700"
            htmlFor="manage-player-name"
          >
            用户名
          </label>
          <input
            className="w-full rounded-2xl border border-stone-900/12 bg-white/85 px-4 py-3 outline-none transition focus:border-[#c95c2b]"
            id="manage-player-name"
            maxLength={20}
            onChange={(event) => setDraftName(event.target.value)}
            placeholder="输入用户名，可随时跳过"
            value={draftName}
          />
          <p className="mt-3 text-xs leading-6 text-stone-500">
            修改后的用户名会用于后续新成绩。清空后，后续纪录将显示为未命名玩家。
          </p>
        </form>
      </GameDialogShell>
    );
  },
);

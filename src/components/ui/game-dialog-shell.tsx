"use client";

import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "src/components/ui/dialog";
import { cn } from "src/lib/utils";

type GameDialogShellProps = {
  open: boolean;
  title: string;
  description: string;
  children?: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  onOpenChange?: (open: boolean) => void;
  contentClassName?: string;
};

export function GameDialogShell({
  children,
  contentClassName,
  description,
  dismissible = true,
  footer,
  onOpenChange,
  open,
  title,
}: GameDialogShellProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen || !dismissible) {
          return;
        }

        onOpenChange?.(false);
      }}
    >
      <DialogContent
        className={cn("max-w-md", contentClassName)}
        onEscapeKeyDown={(event) => {
          if (!dismissible) {
            event.preventDefault();
          }
        }}
        onInteractOutside={(event) => {
          if (!dismissible) {
            event.preventDefault();
          }
        }}
        showCloseButton={false}
      >
        <DialogHeader>
          <p className="text-sm uppercase tracking-[0.24em] text-stone-500">
            FlipOrder
          </p>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {children}

        {footer ? (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

"use client";

import NiceModal from "@ebay/nice-modal-react";

type ProvidersProps = {
  children: React.ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  return <NiceModal.Provider>{children}</NiceModal.Provider>;
}

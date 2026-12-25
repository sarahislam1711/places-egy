import { useEffect, useState, type ComponentType } from "react";
import { onSignupModalRequested } from "@/lib/favorites";
import type { SignupRequest } from "@/components/SignupGateModal";

/**
 * Listens for "open the signup pop-up" (lib/favorites.ts) and downloads the
 * pop-up on the first request, so pages don't carry it for every visitor.
 */
export function SignupGate() {
  const [Modal, setModal] = useState<ComponentType<{ initial: SignupRequest }> | null>(null);
  const [request, setRequest] = useState<SignupRequest | null>(null);

  useEffect(() => {
    if (Modal) return; // the pop-up now listens for itself
    let live = true;
    const stop = onSignupModalRequested((detail) => {
      setRequest(detail);
      import("@/components/SignupGateModal").then(
        (m) => live && setModal(() => m.default),
        () => {}, // offline: the next tap on a heart tries again
      );
    });
    return () => {
      live = false;
      stop();
    };
  }, [Modal]);

  return Modal && request ? <Modal initial={request} /> : null;
}

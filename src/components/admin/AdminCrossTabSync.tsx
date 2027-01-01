"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function broadcastAdminSignIn() {
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel("uday_admin_sync");
      ch.postMessage({ type: "SIGN_IN" });
      ch.close();
    }
    localStorage.setItem("uday_admin_signin", String(Date.now()));
  } catch {
    // Ignore storage/channel errors in restricted contexts
  }
}

export function broadcastAdminSignOut() {
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel("uday_admin_sync");
      ch.postMessage({ type: "SIGN_OUT" });
      ch.close();
    }
    localStorage.setItem("uday_admin_signout", String(Date.now()));
  } catch {
    // Ignore storage/channel errors in restricted contexts
  }
}

export function AdminCrossTabSync() {
  const router = useRouter();

  useEffect(() => {
    let ch: BroadcastChannel | null = null;

    function handleSignOut() {
      router.replace("/admin/login");
      router.refresh();
    }

    if (typeof BroadcastChannel !== "undefined") {
      ch = new BroadcastChannel("uday_admin_sync");
      ch.onmessage = (e) => {
        if (e.data?.type === "SIGN_OUT") handleSignOut();
      };
    }

    function onStorage(e: StorageEvent) {
      if (e.key === "uday_admin_signout") handleSignOut();
    }
    window.addEventListener("storage", onStorage);

    return () => {
      ch?.close();
      window.removeEventListener("storage", onStorage);
    };
  }, [router]);

  return null;
}

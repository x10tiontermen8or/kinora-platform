"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Wifi, WifiOff } from "lucide-react";

/** #19 Offline-Resilient Connection Banner with automatic reconnect confirmation. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  const [reconnected, setReconnected] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    const onOff = () => {
      setOffline(true);
      setReconnected(false);
    };
    const onOn = () => {
      setOffline(false);
      setReconnected(true);
      setTimeout(() => setReconnected(false), 3000);
    };
    window.addEventListener("offline", onOff);
    window.addEventListener("online", onOn);
    return () => {
      window.removeEventListener("offline", onOff);
      window.removeEventListener("online", onOn);
    };
  }, []);

  return (
    <AnimatePresence>
      {(offline || reconnected) && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          className="fixed left-1/2 top-16 z-[98] -translate-x-1/2 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: offline ? "rgba(244,63,94,0.16)" : "rgba(16,185,129,0.16)",
            borderColor: offline ? "rgba(244,63,94,0.45)" : "rgba(16,185,129,0.45)",
            color: offline ? "#f43f5e" : "#10b981",
          }}
        >
          {offline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
          {offline ? "You're offline — actions will retry on reconnect" : "Back online — synced!"}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import React, { useEffect } from "react";
import { RouteErrorCard } from "@/components/RouteErrorCard";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[/bounties] route error:", error);
  }, [error]);

  return <RouteErrorCard routeLabel="Bounties" error={error} reset={reset} />;
}

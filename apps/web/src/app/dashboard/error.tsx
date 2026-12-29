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
    console.error("[/dashboard] route error:", error);
  }, [error]);

  return <RouteErrorCard routeLabel="Dashboard" error={error} reset={reset} />;
}

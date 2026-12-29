"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const BASE_TITLE = "KINORA — Skills connect. Possibilities grow.";

/** Dynamic Tab Title & Live Room indicator badge. */
export function DynamicTabTitle({ unread = 0 }: { unread?: number }) {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.includes("/room")) {
      document.title = "● LIVE · KINORA Session Room";
    } else if (unread > 0) {
      document.title = `(${unread}) ${BASE_TITLE}`;
    } else {
      document.title = BASE_TITLE;
    }
    return () => {
      document.title = BASE_TITLE;
    };
  }, [pathname, unread]);

  return null;
}

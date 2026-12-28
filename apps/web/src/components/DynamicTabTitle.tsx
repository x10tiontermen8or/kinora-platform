"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useUnreadMessagesCount } from "@/lib/useUnreadMessages";

const BASE_TITLE = "KINORA — Skills connect. Possibilities grow.";

/** #10 Dynamic Tab Title & Live Room indicator badge. */
export function DynamicTabTitle() {
  const pathname = usePathname();
  const unread = useUnreadMessagesCount();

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

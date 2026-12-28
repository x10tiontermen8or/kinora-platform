/**
 * UX & Accessibility (a11y) audit matrix for KINORA.
 * Run interactively with Playwright once @playwright/test is installed:
 *   pnpm add -D @playwright/test && npx playwright test apps/web/e2e/a11y-and-ux.spec.ts
 */
export interface UxAuditCase {
  id: string;
  route: string;
  check: string;
  expected: string;
}

export const UX_AND_A11Y_CASES: UxAuditCase[] = [
  {
    id: "search-expand-left-esc",
    route: "/",
    check: "Click Search (⌘K) in header, verify input expands left, click ESC button",
    expected: "Search input becomes visible without shifting icons, then closes cleanly on ESC click.",
  },
  {
    id: "theme-toggle-circular-reveal",
    route: "/",
    check: "Click Sun/Moon theme toggle button",
    expected: "html[data-theme] switches between light and dark with circular View Transition.",
  },
  {
    id: "i18n-toggle-en-hi",
    route: "/dashboard",
    check: "Click EN / हि toggle in header",
    expected: "Sidebar and mobile tab labels switch cleanly between English and Hindi.",
  },
  {
    id: "admin-console-restricted",
    route: "/admin",
    check: "Visit /admin as signed-out or non-admin user",
    expected: "Admin link is hidden from sidebar and /admin renders restricted empty state.",
  },
  {
    id: "community-invite-share-modal",
    route: "/community",
    check: "Click Invite (+25 cr)",
    expected: "Toast fires and YouTube-style ShareModal opens with WhatsApp/X/Telegram/LinkedIn/Email/Copy.",
  },
  {
    id: "logout-confirm-modal",
    route: "/dashboard",
    check: "Click Sign out icon while authenticated",
    expected: "ConfirmModal asks for confirmation before clearing the session.",
  },
  {
    id: "zero-console-errors",
    route: "/discover",
    check: "Switch between Grid and Constellation views in both Light and Dark mode",
    expected: "Zero uncaught console or hydration errors.",
  },
];

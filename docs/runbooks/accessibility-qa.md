# Runbook: Accessibility QA Checklist

1. Verify keyboard navigation (`Tab`, `Escape` on modals/command palette).
2. Confirm `node scripts/audit/check_image_alts.mjs` and `check_reduced_motion.mjs` pass.
3. Check WCAG contrast ratios in both Light and Dark themes.
4. Test compact/spacious density toggles inside `/settings`.

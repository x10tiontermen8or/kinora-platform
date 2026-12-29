/** Maps database and provider error codes to plain-language user feedback. */

export function friendlyErrorMessage(codeOrMessage: string | null | undefined): string {
  if (!codeOrMessage) return "Something went wrong. Please try again.";
  const v = codeOrMessage.toUpperCase();
  if (v.includes("23505")) return "That entry already exists.";
  if (v.includes("42501")) return "You do not have permission to perform this action.";
  if (v.includes("PGRST116")) return "The requested record could not be found.";
  if (v.includes("JWT") || v.includes("UNAUTH")) return "Your session expired. Please sign in again.";
  if (v.includes("RATE LIMIT") || v.includes("429")) return "Too many requests right now. Please wait a moment.";
  if (v.includes("NETWORK") || v.includes("FETCH")) return "Network issue detected. Check your connection and retry.";
  return codeOrMessage;
}

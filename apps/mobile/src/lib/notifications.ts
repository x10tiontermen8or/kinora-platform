/**
 * Expo Push Notification registration contract.
 * Wire with `expo-notifications` once building a dev client / EAS build.
 */
export interface PushRegistrationResult {
  granted: boolean;
  token: string | null;
  reason?: string;
}

export async function registerForPushNotifications(): Promise<PushRegistrationResult> {
  return {
    granted: false,
    token: null,
    reason: "Install expo-notifications in EAS build to request native Android push tokens.",
  };
}

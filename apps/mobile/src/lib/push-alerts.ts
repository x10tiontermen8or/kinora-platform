/**
 * #11 Expo Android Push Notification Payload Router
 * Maps incoming notifications to deep-linked mobile screens.
 */
import { parseKinoraDeepLink, type MobileRoute } from "./deep-linking";

export type KinoraPushKind =
  | "SWAP_PROPOSAL"
  | "CYCLE_INVITE"
  | "LOBBY_KNOCK"
  | "PROOF_VERIFIED"
  | "MISSION_TASK";

export interface KinoraPushPayload {
  kind: KinoraPushKind;
  title: string;
  body: string;
  url: string;
}

export function routeFromPushPayload(payload: KinoraPushPayload): MobileRoute {
  return parseKinoraDeepLink(payload.url);
}

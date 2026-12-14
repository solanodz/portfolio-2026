"use client";

import { track as vercelTrack } from "@vercel/analytics";
import posthog from "posthog-js";

type EventProperties = Record<string, string | number | boolean | null | undefined>;

/**
 * A named visitor action. Page views, geo, device, referrer and session
 * replay come from PostHog automatically; this is for intent (copy email,
 * outbound, palette).
 */
export function trackEvent(name: string, properties?: EventProperties) {
  vercelTrack(name, properties);
  posthog.capture(name, properties);
}

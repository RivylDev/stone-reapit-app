/**
 * Which Agentbox listing features may be shown on a property page.
 *
 * Agentbox's feature list doubles as a tagging tool: Stone uses "Stone Website"
 * (109 listings on staging, 4th Dec 2026) and "Stone Hub" to route listings
 * internally. They are not property features and must not appear under
 * "Property features". The match is case-insensitive and ignores spacing.
 */
export const INTERNAL_FEATURES: readonly string[] = ['Stone Website', 'Stone Hub'];

const internal = new Set(INTERNAL_FEATURES.map(normalise));

function normalise(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toLowerCase();
}

export function publicFeatures(features: readonly string[]): string[] {
  return features.filter((feature) => !internal.has(normalise(feature)));
}

/**
 * Open homes and auction times for the property page.
 *
 * Agentbox sends these with an offset ("2026-11-28T11:00:00+11:00") and the
 * mapper stores them as UTC, so they must be shown in the listing's own time
 * zone, not the server's (UTC) or the visitor's. Queensland has no daylight
 * saving, which is why the state decides the zone rather than one Sydney zone
 * for everything.
 *
 * Zander, 2nd Dec 2026 (Figma): "will this feed through all booked OFIs and an
 * auction date/time if the auction is booked?"
 */
import type { ListingInspection } from './types/listing.ts';

const ZONES: Record<string, string> = {
  NSW: 'Australia/Sydney',
  ACT: 'Australia/Sydney',
  VIC: 'Australia/Melbourne',
  TAS: 'Australia/Hobart',
  QLD: 'Australia/Brisbane',
  SA: 'Australia/Adelaide',
  NT: 'Australia/Darwin',
  WA: 'Australia/Perth',
};

export function listingTimeZone(state: string | null): string {
  return ZONES[(state ?? '').trim().toUpperCase()] ?? 'Australia/Sydney';
}

function parts(iso: string, timeZone: string) {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat('en-AU', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone,
  }).format(date);
  const time = new Intl.DateTimeFormat('en-AU', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone,
  }).format(date).replace(/\s/g, '').toLowerCase();
  return { day, time };
}

/** "Saturday 28 November, 11:00am to 11:30am" */
export function formatInspection(inspection: ListingInspection, timeZone: string): string {
  const start = parts(inspection.startsAt, timeZone);
  if (!inspection.endsAt) return `${start.day}, ${start.time}`;
  const end = parts(inspection.endsAt, timeZone);
  return end.day === start.day
    ? `${start.day}, ${start.time} to ${end.time}`
    : `${start.day}, ${start.time} to ${end.day}, ${end.time}`;
}

/** "Friday 16 October, 5:30pm" */
export function formatAuction(iso: string, timeZone: string): string {
  const { day, time } = parts(iso, timeZone);
  return `${day}, ${time}`;
}

/** Every booked open home that has not finished yet, soonest first. */
export function upcomingInspections(
  inspections: readonly ListingInspection[],
  now: Date,
): ListingInspection[] {
  const cutoff = now.getTime();
  return inspections
    .filter((i) => new Date(i.endsAt ?? i.startsAt).getTime() >= cutoff)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** The auction, when one is booked and has not happened yet. */
export function upcomingAuction(auctionAt: string | null, now: Date): string | null {
  if (!auctionAt) return null;
  const at = new Date(auctionAt).getTime();
  return Number.isNaN(at) || at < now.getTime() ? null : auctionAt;
}

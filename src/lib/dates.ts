// Dates in the inventory: the date on each tile and the month / year filter use the same day.
import type { HeyPoint } from "../types/heypoint";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** When it landed in the inventory: the day it was collected, or the day it was sent if unknown. */
export function inventoryDate(h: Pick<HeyPoint, "collected_at" | "created_at">): Date {
  return new Date(h.collected_at ?? h.created_at);
}

/** e.g. "11/29/26", as on the inventory tile. */
export function shortDate(d: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(d.getMonth() + 1)}/${two(d.getDate())}/${two(d.getFullYear() % 100)}`;
}

/** Age of a reply as on the view card: "20s", "5m", "1hr", "3d", "2w". */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}hr`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}

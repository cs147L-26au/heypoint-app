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

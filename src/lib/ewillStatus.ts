/**
 * Electronic wills have three states, not two: a law can be ENACTED but not yet
 * in force (New York: effective Dec 12, 2027). `recognized` means enacted; only
 * "in_effect" means a will executed electronically today would be valid.
 * Every page that shows e-will status derives it from here.
 */
export type EwillStatus = "in_effect" | "enacted_pending" | "none";

export function electronicWillStatus(
  ew: { recognized: boolean; effective_date?: string | null },
  now: number = Date.now()
): EwillStatus {
  if (!ew.recognized) return "none";
  const eff = ew.effective_date ? new Date(`${ew.effective_date}T00:00:00Z`) : null;
  if (eff && !Number.isNaN(eff.getTime()) && eff.getTime() > now) return "enacted_pending";
  return "in_effect";
}

/** "December 2027" for a pending e-will law, else null. */
export function electronicWillEffectiveLabel(ew: {
  recognized: boolean;
  effective_date?: string | null;
}): string | null {
  if (electronicWillStatus(ew) !== "enacted_pending" || !ew.effective_date) return null;
  return new Date(`${ew.effective_date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

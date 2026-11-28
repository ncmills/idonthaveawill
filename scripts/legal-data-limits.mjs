/**
 * legal-data-limits.mjs — the ONE place the legal-data age limits live.
 *
 * Ruling SWEEP-1420-SAT (2), status/rulings.md:460: "builds fail at 365 days for statute rows
 * and 60 days for pending links, AND a scheduled re-research job refreshes every row before
 * 180 days so the page as-of date stays recent".
 *
 * Read by scripts/check-stale-datasets.mjs, scripts/check-unsourced-facts.mjs (build guards)
 * and scripts/list-research-due.mjs (the monthly re-research issue).
 */

// Build guards: older than this FAILS the build (365 ok, 366 fails).
export const STATUTE_MAX_AGE_DAYS = 365; // a state row's last_researched
export const PENDING_MAX_AGE_DAYS = 60; // a row's sourcePendingSince (citation with no official link)

// Re-research job (monthly): older than this is listed as due. Ruling SWEEP-1450-SAT (1)(a),
// status/rulings.md:461: 148 / 28 so the monthly run warns in time. A row at 148 days is not
// listed; the next run is at most 31 days later, i.e. day 179 (< 180 target) for statute rows
// and day 59 (< 60 build fail) for pending links.
export const STATUTE_TARGET_AGE_DAYS = 180; // ruling: refresh every row before this
export const STATUTE_RESEARCH_DUE_DAYS = 148;
export const PENDING_RESEARCH_DUE_DAYS = 28;

/** Whole days from an ISO YYYY-MM-DD date to `now`; NaN if the date is invalid. */
export function ageDays(isoDate, now) {
  const t = typeof isoDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? Date.parse(isoDate) : NaN;
  if (Number.isNaN(t)) return NaN;
  return Math.floor((now.getTime() - t) / 86400000);
}

/** NOW env (tests) or the real clock. */
export function nowFromEnv() {
  return process.env.NOW ? new Date(process.env.NOW) : new Date();
}

/**
 * Section 48.6 (owner decision of 17 December 2026): the build moment, about 1 s: the tile flashes, the defense grows,
 * sparkles, birds for a nature based one, and two tags rise over the tile: "+N biodiversity" and "Homes at risk A → B".
 * The numbers are the run's own: A and B are what the HUD's "Homes at risk" shows before and after the build
 * (`ActionRun.homesAtRisk`, the same count the storm resolves), the biodiversity its change.
 */
export const BUILD_MOMENT_MS = 1000;
/** How long the tags stay up (they rise and fade). */
export const BUILD_TAGS_MS = 1800;

const signed = (n: number): string => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

/** The tags for a build: the biodiversity change (if any), then the next storm's homes at risk before and after. */
export function buildMomentTags(bioChange: number, risk: { before: number; after: number } | null): { text: string; tone: "good" | "bad" | "plain" }[] {
  const tags: { text: string; tone: "good" | "bad" | "plain" }[] = [];
  if (bioChange !== 0) tags.push({ text: `${signed(bioChange)} biodiversity`, tone: bioChange > 0 ? "good" : "bad" });
  if (risk) tags.push({ text: `Homes at risk ${risk.before} → ${risk.after}`, tone: risk.after < risk.before ? "good" : risk.after > risk.before ? "bad" : "plain" });
  return tags;
}

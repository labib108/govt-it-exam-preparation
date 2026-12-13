export type PaletteState = "current" | "flagged" | "answered" | "unanswered";

/** Current wins, then flagged, then answered. */
export function paletteState(opts: { isCurrent: boolean; flagged: boolean; answered: boolean }): PaletteState {
  if (opts.isCurrent) return "current";
  if (opts.flagged) return "flagged";
  return opts.answered ? "answered" : "unanswered";
}

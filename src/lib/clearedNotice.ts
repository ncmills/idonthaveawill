// Decides whether the "Your family answers changed" notice should be scrolled
// into view. It scrolls only on the change from no cleared answers to some,
// not while the notice is already showing and not when it is dismissed.
export function shouldRevealClearedNotice(previous: number, next: number): boolean {
  return previous === 0 && next > 0;
}

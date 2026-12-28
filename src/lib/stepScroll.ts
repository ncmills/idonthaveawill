// Where to scroll so a questionnaire step opens at its heading.
// sectionTop is the step's top edge measured from the top of the viewport
// (getBoundingClientRect().top); scrollY is how far the page is scrolled now.
// The result is the page position that puts the section top 16px below the
// top of the window, never below 0.
export function stepScrollTarget(sectionTop: number, scrollY: number): number {
  return Math.max(0, scrollY + sectionTop - 16);
}

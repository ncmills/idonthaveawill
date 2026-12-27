**Verdict: IW-01, IW-03 and IW-04 are fixed on branch lane/willfix1 (code commit 5d0eeb0). IW-02 is unchanged and waits for Nick. Nothing pushed or deployed.**
Proof: all 204 tests pass, gated site build exit 0, type check clean. 51 of the new tests failed with the old generator files. Fully answered wills for 51 states (married/divorced, one heir/split; 204 wills) are byte-identical before and after. Faults also walked on a local build, invented answers.
**IW-01** Cause: templates printed name and relation unchecked; Pets never asked. Before: "I request that , my , assume the care". After: step says "Pet 1, caretaker: name"; no will is made without it.
One rule for every person (src/lib/peopleRules.ts): executor, backup, guardians, gifts, heirs, digital, pets, exclusions, simultaneous death, spouse, children; also gift item and pet. Name missing: asked. Relation blank: the ", my ..." words are left out.
**IW-03** Cause: the digital article prints only with a person, and the step never asked. Before: typed wish dropped silently. After: step asks for the name; a draft with typed wishes and no name is refused.
**IW-04** Cause: family changes did not touch other answers. After: matching choices are cleared and listed on screen (browser: executor, heir, guardian).
**Saved drafts** (not changed): IW-01, 03 and 04 drafts show "Your will was not made" and the list. A PA draft still shows the IW-02 disagreement.
**Legal wording, please check:** no sentence added or reworded. With a blank relation only, willGenerator.ts and louisiana.ts now omit ", my ..." / ", ... of the Testator" / "()". Some of these blanks were reachable before (backup executor, gift, heir).
**IW-02** Depends on state only, not marital answer or screen size. Affected: **Pennsylvania only** (all 51 checked in code). CA, MD, OH print no affidavit and their sheets claim none.
Cause: PA has witness count 0; witness lines and affidavit have been skipped on purpose since commit 053c0ad (21 April).
The PA sheet today: step 3 "Find 2 witnesses (strongly recommended)" and have them sign the will; step 5 "Your will includes a self-proving affidavit at the end." The will has neither.
**Question for Nick:** for Pennsylvania, which?
A) Print two witness lines and an affidavit. Needs PA text you approve (20 Pa.C.S. 3132.1; I did not read the statute). The existing text was written for other states.
B) Keep the will as is and change the sheet so it claims neither an affidavit nor lines to sign. Needs your sentences.
**Not verified / limits:** a draft leftover labelled e.g. "partner" or unlabelled cannot be detected; free-text boxes are not scanned. Clearing is immediate, with no undo. New on-screen messages (not will text) need your eye. Live site not touched.
One old test fixture changed (will-consistency F1: an unmarried person had a "spouse" executor).
**Integrator:** get Nick's OK on the two wording points, then merge lane/willfix1 to main (main auto-deploys). No engine change.

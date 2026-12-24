// Job 47: step_completed must name the step just finished. A ref updated after logging made
// step 2 send step 1's step_id with step 2's step_index.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const src = readFileSync(join(process.cwd(), "src/components/questionnaire/QuestionnaireShell.tsx"), "utf8");

test("step_completed takes step_id and step_index from the same current step", () => {
  assert.match(src, /trackStepCompleted\(currentStep\.id, currentStepIndex,/);
  assert.doesNotMatch(src, /prevStepRef/);
});

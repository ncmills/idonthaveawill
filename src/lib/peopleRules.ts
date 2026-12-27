import type { WillAnswers, Person } from "./types";
import { dropInactiveAnswers, hasMinorOrUnknownAgeChild } from "./answerConsistency";

/**
 * One rule for every person the will names. A person's sentence is never
 * printed without a name: the step asks, and the generator refuses. A blank
 * relationship leaves the ", my …" words out (relationshipPhrase).
 * Every person field is listed once, in personSlots; a new one goes there.
 */

export interface PeopleProblem {
  step: string;
  message: string;
}

interface Slot {
  step: string;
  label: string;
  person: Person | undefined;
  /** The sentence is printed whether or not anything was typed. */
  required: boolean;
  /** Also counts as "something typed" for an optional person. */
  typed?: string;
  clear: (a: WillAnswers) => void;
}

const has = (v: string | undefined) => (v ?? "").trim() !== "";
const at = <T,>(list: T[], i: number, value: T) => list.map((x, j) => (j === i ? value : x));
const blankLoc = () => ({ name: "", relationship: "", cityState: "" });

function personSlots(a: WillAnswers): Slot[] {
  const slots: Slot[] = [
    { step: "executor", label: "Executor", person: a.executor, required: true, clear: (n) => { n.executor = blankLoc(); } },
    { step: "executor", label: "Backup executor", person: a.alternateExecutor, required: false, typed: a.alternateExecutor?.cityState, clear: (n) => { n.alternateExecutor = blankLoc(); } },
    { step: "guardians", label: "Guardian", person: a.guardian, required: false, typed: a.guardian?.cityState, clear: (n) => { delete n.guardian; } },
    { step: "guardians", label: "Backup guardian", person: a.alternateGuardian, required: false, typed: a.alternateGuardian?.cityState, clear: (n) => { delete n.alternateGuardian; } },
  ];
  (a.specificBequests ?? []).forEach((b, i) => {
    slots.push({ step: "bequests", label: `Gift ${i + 1}, who gets it`, person: b.recipient, required: true,
      clear: (n) => { n.specificBequests = at(n.specificBequests, i, { ...n.specificBequests[i], recipient: { name: "", relationship: "" } }); } });
    if (b.alternateDisposition === "specific_person") {
      slots.push({ step: "bequests", label: `Gift ${i + 1}, the other person`, person: b.alternatePerson, required: true,
        clear: (n) => { n.specificBequests = at(n.specificBequests, i, { ...n.specificBequests[i], alternatePerson: undefined }); } });
    }
  });
  (a.residuaryBeneficiaries ?? []).forEach((b, i) => {
    slots.push({ step: "residuary", label: `Everything else, person ${i + 1}`, person: b, required: true,
      clear: (n) => { n.residuaryBeneficiaries = at(n.residuaryBeneficiaries, i, { ...n.residuaryBeneficiaries[i], name: "", relationship: "" }); } });
  });
  const split = a.residuaryType === "split";
  if (!split || a.residuaryAlternateRule === "specific_person") {
    slots.push({ step: "residuary", label: "Everything else, backup person", person: a.residuaryAlternate, required: split, clear: (n) => { delete n.residuaryAlternate; } });
  }
  if (a.includeDigitalAssets === true) {
    const typed = [a.digitalInstructions, a.passwordManagerLocation].find(has);
    slots.push({ step: "digital", label: "Digital accounts, who gets access", person: a.digitalExecutor, required: false, typed, clear: (n) => { delete n.digitalExecutor; } });
  }
  (a.pets ?? []).forEach((p, i) => {
    slots.push({ step: "pets", label: `Pet ${i + 1}, caretaker`, person: p.caretaker, required: true,
      clear: (n) => { n.pets = at(n.pets, i, { ...n.pets[i], caretaker: { name: "", relationship: "" } }); } });
  });
  (a.disinheritances ?? []).forEach((d, i) => {
    slots.push({ step: "disinherit", label: `Exclusions, person ${i + 1}`, person: d, required: true,
      // Marked here, removed afterwards so the other rows keep their positions.
      clear: (n) => { n.disinheritances = at(n.disinheritances, i, { name: "", relationship: "\0" }); } });
  });
  slots.push({ step: "simultaneous", label: "Simultaneous death", person: a.simultaneousDeathBeneficiary, required: false, clear: (n) => { delete n.simultaneousDeathBeneficiary; } });
  return slots;
}

// Exact words only: "ex-wife" or "stepson" is not a leftover.
const SPOUSE = /^\s*(my\s+)?(spouse|husband|wife)\s*$/i;
const CHILD = /^\s*(my\s+)?(son|daughter|child)\s*$/i;

/** Everything that would print a hole, drop something typed, or contradict the family answers. */
export function findPeopleProblems(input: WillAnswers): PeopleProblem[] {
  const a = dropInactiveAnswers(input);
  const out: PeopleProblem[] = [];
  const add = (step: string, message: string) => out.push({ step, message });

  if (a.maritalStatus === "married" && !has(a.spouseName)) add("family", "Your spouse's name");
  (a.children ?? []).forEach((c, i) => { if (!has(c.name)) add("children", `Child ${i + 1}: name`); });
  (a.specificBequests ?? []).forEach((b, i) => { if (!has(b.item)) add("bequests", `Gift ${i + 1}: what it is`); });
  if (!(a.residuaryBeneficiaries ?? []).length) add("residuary", "Who gets everything else");
  (a.pets ?? []).forEach((p, i) => { if (!has(p.description)) add("pets", `Pet ${i + 1}: the pet`); });
  if (a.includeDigitalAssets === true && !has(a.digitalExecutor?.name)
    && [a.digitalInstructions, a.passwordManagerLocation, a.digitalExecutor?.relationship].some(has)) {
    add("digital", "Digital accounts, who gets access: name");
  }

  for (const s of personSlots(a)) {
    const relationship = s.person?.relationship ?? "";
    if (!has(s.person?.name)) {
      const typed = has(relationship) || has(s.typed);
      if (s.step !== "digital" && (s.required || typed)) add(s.step, `${s.label}: name`);
      continue;
    }
    if (a.maritalStatus !== "married" && SPOUSE.test(relationship)) {
      add(s.step, `${s.label}: says "${relationship.trim()}", but your answers say you are not married`);
    } else if (a.hasChildren === false && CHILD.test(relationship)) {
      add(s.step, `${s.label}: says "${relationship.trim()}", but your answers say you have no children`);
    }
  }
  return out;
}

/** The problems a step can ask the person to fix before Continue. */
export function stepProblems(a: WillAnswers, step: string): string[] {
  const out = findPeopleProblems(a).filter((p) => p.step === step).map((p) => p.message);
  // Saying Yes to digital accounts asks for a person even with nothing else typed.
  if (step === "digital" && a.includeDigitalAssets === true && !has(a.digitalExecutor?.name) && out.length === 0) {
    out.push("Digital accounts, who gets access: name");
  }
  return out;
}

const same = (a: string | undefined, b: string) => (a ?? "").trim().toLowerCase() === b;

/**
 * When an answer change removes a spouse or children, take them out of every
 * other answer that used them, and say which choices were cleared.
 */
export function clearOldFamily(prev: WillAnswers, next: WillAnswers): { answers: WillAnswers; cleared: string[] } {
  const leftMarriage = prev.maritalStatus === "married" && next.maritalStatus !== "married";
  const fewerChildren = (next.children ?? []).length < (prev.children ?? []).length;
  const saidNoChildren = next.hasChildren === false && prev.hasChildren !== false;
  const stoppedSpouse = prev.maritalStatus !== next.maritalStatus && next.maritalStatus !== "married";
  if (!stoppedSpouse && !fewerChildren && !saidNoChildren) return { answers: next, cleared: [] };

  const kept = new Set((next.children ?? []).map((c) => c.name.trim().toLowerCase()));
  const gone = [
    ...(leftMarriage ? [prev.spouseName] : []),
    ...(fewerChildren ? prev.children.map((c) => c.name).filter((n) => !kept.has(n.trim().toLowerCase())) : []),
  ].map((n) => (n ?? "").trim().toLowerCase()).filter(Boolean);

  const answers: WillAnswers = { ...next };
  const cleared: string[] = [];
  for (const s of personSlots(next)) {
    const name = s.person?.name;
    if (!has(name)) continue;
    const relationship = s.person?.relationship ?? "";
    if (gone.some((g) => same(name, g))
      || (stoppedSpouse && SPOUSE.test(relationship))
      || (saidNoChildren && CHILD.test(relationship))) {
      s.clear(answers);
      cleared.push(`${s.label}: ${name!.trim()}`);
    }
  }
  if (answers.disinheritances?.some((d) => d.relationship === "\0")) {
    answers.disinheritances = answers.disinheritances.filter((d) => d.relationship !== "\0");
    if (!answers.disinheritances.length) answers.hasDisinheritances = null;
  }
  if (saidNoChildren || (fewerChildren && !hasMinorOrUnknownAgeChild(answers))) {
    for (const [label, key] of [["Guardian", "guardian"], ["Backup guardian", "alternateGuardian"]] as const) {
      const name = prev[key]?.name;
      if (has(name)) cleared.push(`${label}: ${name!.trim()}`);
      delete answers[key];
    }
    delete answers.inheritanceAge;
  }
  return { answers, cleared: [...new Set(cleared)] };
}

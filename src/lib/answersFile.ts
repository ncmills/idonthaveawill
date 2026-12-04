// Save / resume questionnaire answers as a local JSON file.
// Entirely client-side: the file is built and read in the browser and is never sent anywhere.
import type { WillAnswers } from "./types";
import { EMPTY_ANSWERS } from "./types";
import { STATES_SLIM } from "./stateDataClient";

export const ANSWERS_FILE_VERSION = 1;
export const ANSWERS_FILE_MAX_CHARS = 200_000;
export const ANSWERS_FILE_NAME = "my-will-answers.json";

type Kind = "string" | "boolean" | "boolOrNull" | "number" | "object" | "array";

// One entry per WillAnswers key. `satisfies` makes tsc fail if a key is added to
// WillAnswers and not listed here (Record<keyof WillAnswers, ...> requires every key).
const FIELD_KINDS = {
  state: "string",
  fullName: "object",
  city: "string",
  county: "string",
  dateOfBirth: "string",
  maritalStatus: "string",
  spouseName: "string",
  exSpouseName: "string",
  hasChildren: "boolOrNull",
  children: "array",
  guardian: "object",
  alternateGuardian: "object",
  inheritanceAge: "number",
  executor: "object",
  alternateExecutor: "object",
  waiveBond: "boolean",
  executorCanSellProperty: "boolean",
  hasSpecificBequests: "boolOrNull",
  specificBequests: "array",
  residuaryType: "string",
  residuaryBeneficiaries: "array",
  residuaryAlternate: "object",
  residuaryAlternateRule: "string",
  includeDigitalAssets: "boolOrNull",
  digitalExecutor: "object",
  digitalInstructions: "string",
  hasPasswordManager: "boolOrNull",
  passwordManagerLocation: "string",
  debtHandling: "string",
  debtInstructions: "string",
  hasFuneralWishes: "boolOrNull",
  funeralWishes: "object",
  hasPets: "boolOrNull",
  pets: "array",
  hasDisinheritances: "boolOrNull",
  disinheritances: "array",
  simultaneousDeathBeneficiary: "object",
  includeNoContest: "boolOrNull",
} satisfies Record<keyof WillAnswers, Kind>;

// Closed string sets: a value outside these would produce a malformed will.
const ENUMS: Partial<Record<keyof WillAnswers, readonly string[]>> = {
  maritalStatus: ["single", "married", "divorced", "widowed", ""],
  residuaryType: ["single", "split", ""],
  debtHandling: ["general", "specific", ""],
  residuaryAlternateRule: ["split_among_others", "their_children", "specific_person"],
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

// Nested shapes, one per WillAnswers object type. Each entry: field -> [type, required].
// A nested key not listed here, a missing required key, or a wrong type fails closed.
type Prim = "string" | "boolean" | "number" | "person";
type Shape = Record<string, [Prim, boolean]>;

const PERSON: Shape = { name: ["string", true], relationship: ["string", true] };
const PERSON_LOC: Shape = { ...PERSON, cityState: ["string", true] };
const FULL_NAME: Shape = { first: ["string", true], middle: ["string", true], last: ["string", true] };
const CHILD: Shape = {
  name: ["string", true],
  dateOfBirth: ["string", true],
  relationship: ["string", true],
  hasSpecialNeeds: ["boolean", true],
};
const BEQUEST: Shape = {
  item: ["string", true],
  recipient: ["person", true],
  isRealEstate: ["boolean", true],
  propertyAddress: ["string", false],
  alternateDisposition: ["string", true],
  alternatePerson: ["person", false],
};
const RESIDUARY: Shape = { ...PERSON, percentage: ["number", true] };
const PET: Shape = {
  description: ["string", true],
  caretaker: ["person", true],
  careFund: ["boolean", true],
  careFundAmount: ["number", false],
};
const FUNERAL: Shape = {
  preferBurial: ["boolean", true],
  preferCremation: ["boolean", true],
  specificLocation: ["string", false],
  religiousService: ["string", false],
  otherInstructions: ["string", false],
};

const SHAPES: Partial<Record<keyof WillAnswers, Shape>> = {
  fullName: FULL_NAME,
  children: CHILD,
  guardian: PERSON_LOC,
  alternateGuardian: PERSON_LOC,
  executor: PERSON_LOC,
  alternateExecutor: PERSON_LOC,
  specificBequests: BEQUEST,
  residuaryBeneficiaries: RESIDUARY,
  residuaryAlternate: PERSON,
  digitalExecutor: PERSON,
  funeralWishes: FUNERAL,
  pets: PET,
  disinheritances: PERSON,
  simultaneousDeathBeneficiary: PERSON,
};

// Closed sets inside nested objects (match the unions in types.ts).
const NESTED_ENUMS: Record<string, readonly string[]> = {
  "children.relationship": ["biological", "adopted", "stepchild"],
  "specificBequests.alternateDisposition": ["their_children", "residuary", "specific_person"],
};

const STATE_CODES: readonly string[] = ["", ...STATES_SLIM.map((s) => s.abbreviation)];
// The questionnaire offers 18, 21, 25, 30; any whole age in that band is accepted.
const INHERITANCE_AGE_MIN = 18;
const INHERITANCE_AGE_MAX = 30;

function primOk(kind: Prim, v: unknown): boolean {
  switch (kind) {
    case "string":
      return typeof v === "string";
    case "boolean":
      return typeof v === "boolean";
    case "number":
      return typeof v === "number" && Number.isFinite(v) && v >= 0;
    case "person":
      return shapeOk(PERSON, v, "");
  }
}

function shapeOk(shape: Shape, v: unknown, field: string): boolean {
  if (!isPlainObject(v)) return false;
  for (const key of Object.keys(v)) {
    if (!Object.prototype.hasOwnProperty.call(shape, key)) return false;
  }
  for (const [key, [kind, required]] of Object.entries(shape)) {
    const val = v[key];
    if (val === undefined) {
      if (required) return false;
      continue;
    }
    if (!primOk(kind, val)) return false;
    const allowed = NESTED_ENUMS[`${field}.${key}`];
    if (allowed && !allowed.includes(val as string)) return false;
  }
  return true;
}

function matches(kind: Kind, v: unknown): boolean {
  switch (kind) {
    case "string":
      return typeof v === "string";
    case "boolean":
      return typeof v === "boolean";
    case "boolOrNull":
      return v === null || typeof v === "boolean";
    case "number":
      return typeof v === "number" && Number.isFinite(v);
    case "object":
      return isPlainObject(v);
    case "array":
      return Array.isArray(v) && v.every(isPlainObject);
  }
}

export function serializeAnswers(answers: WillAnswers, now: Date): string {
  return JSON.stringify(
    { version: ANSWERS_FILE_VERSION, savedAt: now.toISOString(), answers },
    null,
    2,
  );
}

export type ParseResult =
  | { ok: true; answers: WillAnswers }
  | { ok: false; reason: string };

export function parseAnswersFile(text: string): ParseResult {
  try {
    if (typeof text !== "string") return { ok: false, reason: "File could not be read." };
    if (text.length > ANSWERS_FILE_MAX_CHARS) {
      return { ok: false, reason: "That file is too large to be a saved answers file." };
    }
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      return { ok: false, reason: "That file is not a saved answers file (not valid JSON)." };
    }
    if (!isPlainObject(data)) {
      return { ok: false, reason: "That file is not a saved answers file." };
    }
    if (data.version !== ANSWERS_FILE_VERSION) {
      return { ok: false, reason: "That saved answers file is from an unsupported version." };
    }
    const raw = data.answers;
    if (!isPlainObject(raw)) {
      return { ok: false, reason: "That saved answers file has no answers in it." };
    }
    for (const [key, value] of Object.entries(raw)) {
      if (!Object.prototype.hasOwnProperty.call(FIELD_KINDS, key)) {
        return { ok: false, reason: `That file has an unexpected field: ${key.slice(0, 40)}.` };
      }
      const k = key as keyof WillAnswers;
      if (!matches(FIELD_KINDS[k], value)) {
        return { ok: false, reason: `That file has an invalid value for ${key}.` };
      }
      const allowed = ENUMS[k];
      if (allowed && !allowed.includes(value as string)) {
        return { ok: false, reason: `That file has an invalid value for ${key}.` };
      }
      const shape = SHAPES[k];
      if (shape) {
        const items = Array.isArray(value) ? value : [value];
        if (!items.every((item) => shapeOk(shape, item, key))) {
          return { ok: false, reason: `That file has an invalid value for ${key}.` };
        }
      }
      if (k === "state" && !STATE_CODES.includes(value as string)) {
        return { ok: false, reason: `That file has an invalid value for ${key}.` };
      }
      if (
        k === "inheritanceAge" &&
        (!Number.isInteger(value) ||
          (value as number) < INHERITANCE_AGE_MIN ||
          (value as number) > INHERITANCE_AGE_MAX)
      ) {
        return { ok: false, reason: `That file has an invalid value for ${key}.` };
      }
    }
    const answers = { ...EMPTY_ANSWERS, ...(raw as Partial<WillAnswers>) } as WillAnswers;
    return { ok: true, answers };
  } catch {
    return { ok: false, reason: "That file could not be read." };
  }
}

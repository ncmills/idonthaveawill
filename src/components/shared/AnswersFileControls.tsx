"use client";

import { useRef, useState } from "react";
import type { WillAnswers } from "@/lib/types";
import { serializeAnswers, parseAnswersFile, ANSWERS_FILE_NAME } from "@/lib/answersFile";

const linkClass =
  "font-[family-name:var(--font-display)] italic text-[15px] text-[var(--color-ink)] underline decoration-[var(--color-sage)] decoration-[1.5px] underline-offset-[6px] hover:decoration-[var(--color-ink)] transition-colors cursor-pointer";

/** Downloads the answers as a local JSON file. Nothing leaves the browser. */
export function SaveAnswersButton({ answers, className }: { answers: WillAnswers; className?: string }) {
  const onClick = () => {
    const blob = new Blob([serializeAnswers(answers, new Date())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = ANSWERS_FILE_NAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  return (
    <button type="button" onClick={onClick} className={className ?? linkClass}>
      Save my answers
    </button>
  );
}

/** Reads a saved answers file locally and hands validated answers to onResume. */
export function ResumeFromFile({ onResume }: { onResume: (answers: WillAnswers) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    let text: string;
    try {
      text = await file.text();
    } catch {
      setError("That file could not be read.");
      return;
    }
    const result = parseAnswersFile(text);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    setError(null);
    onResume(result.answers);
  };

  return (
    <span className="inline-flex flex-col items-center">
      <button type="button" onClick={() => inputRef.current?.click()} className={linkClass}>
        Resume from a saved file
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        onChange={onChange}
        className="hidden"
        aria-label="Resume from a saved file"
        data-testid="resume-file-input"
      />
      {error && (
        <span role="alert" className="mt-2 text-[13px] text-[var(--color-ink-soft)]">
          {error}
        </span>
      )}
    </span>
  );
}

export function AnswersFileHelper() {
  return (
    <p className="mt-2 text-[13px] text-[var(--color-ink-soft)]">
      The file is saved to your device only. Nothing is uploaded.
    </p>
  );
}

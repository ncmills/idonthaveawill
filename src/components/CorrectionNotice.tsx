import { getCorrectionNotice } from "@/lib/correctionNotices";

/** IDHAW-WRONG-LAW-P0: the same plain notice as /will-requirements/[slug], for other state pages. */
export default function CorrectionNotice({ abbreviation, stateName }: { abbreviation: string; stateName: string }) {
  const correction = getCorrectionNotice(abbreviation);
  if (!correction) return null;
  return (
    <div
      role="note"
      data-testid="correction-notice"
      className="mb-8 rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-[15px] leading-relaxed text-gray-900"
    >
      <p>
        <strong>We are correcting this page.</strong> Part of what it says about {correction.topic} in{" "}
        {stateName} may be wrong. Check the official statute before relying on it:
      </p>
      <ul className="mt-2 list-disc pl-5">
        {correction.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener" className="underline break-words">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

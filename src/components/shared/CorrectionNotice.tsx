import { getCorrectionNotice } from "@/lib/correctionNotices";

// CONTROL IDHAW-WRONG-LAW-P0: a plain notice at the top of a state page whose
// row is being corrected. Renders nothing for other states.
export default function CorrectionNotice({ abbreviation, stateName }: { abbreviation: string; stateName: string }) {
  const sources = getCorrectionNotice(abbreviation);
  if (!sources) return null;
  return (
    <div
      role="note"
      data-testid="correction-notice"
      className="mb-8 border border-amber-300 bg-amber-50 text-amber-950 rounded-md px-4 py-4 text-[15px] leading-relaxed"
    >
      <p className="font-semibold">We are correcting this page.</p>
      <p className="mt-1">
        Part of our {stateName} information does not match the statute. Check the cited statute before relying on
        this page:
      </p>
      <ul className="mt-2 space-y-1 list-disc pl-5">
        {sources.map((s) => (
          <li key={s.url} className="break-words">
            {s.topic}:{" "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline font-medium">
              {s.citation}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

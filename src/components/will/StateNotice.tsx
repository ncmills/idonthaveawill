import { noticeFor } from "@/lib/correctionNotices";

/** Owner wording (2026-12-23) for the will review step. The state pages keep their own wording in correctionNotices.ts. */
export const WILL_REVIEW_NOTICE = {
  lead: "We are checking our state rules.",
  sentence:
    "We are checking each state's will requirements against the official statutes. Check your state's official statute before you rely on this will.",
} as const;

/** Review-step notice. Nothing renders until a state is chosen; links only if the state has listed sources. */
export default function StateNotice({ stateAbbr }: { stateAbbr?: string | null }) {
  if (!stateAbbr) return null;
  const { sources } = noticeFor(stateAbbr);
  return (
    <div
      role="note"
      data-testid="correction-notice"
      className="mb-8 rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-[15px] leading-relaxed text-gray-900"
    >
      <p>
        <strong>{WILL_REVIEW_NOTICE.lead}</strong> {WILL_REVIEW_NOTICE.sentence}
      </p>
      {sources.length > 0 && (
        <ul className="mt-2 list-disc pl-5">
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline break-words">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

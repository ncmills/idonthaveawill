import type { Metadata } from "next";
import { buildOpenGraph } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllStates } from "@/lib/stateData";
import { electronicWillStatus } from "@/lib/ewillStatus";
import { slugToState, stateToSlug, getStateUrl, getEstatePlanningUrl } from "@/lib/stateSlugs";
import { COMMUNITY_PROPERTY_STATES } from "@/lib/types";
import { getStateDeepDive } from "@/lib/stateDeepDives";
import { noticeFor, noticeLead, noticeSentence } from "@/lib/correctionNotices";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllStates().map((s) => ({
    slug: stateToSlug(s.state),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const state = slugToState(slug);
  if (!state) return {};

  // Pack state-specific legal facts into title + description so search snippets
  // match query intent. Ranking queries like "california holographic will
  // requirements" and "are handwritten wills legal in florida" show 0% CTR on
  // the old generic "How to Make a Will in X" template.
  const witnesses = state.witness_requirements.count;
  const needsNotary = state.notarization.required;
  const holographic = state.holographic_wills.recognized;
  const electronic = electronicWillStatus(state.electronic_wills) === "in_effect";

  const hookParts: string[] = [];
  if (holographic) hookParts.push("Holographic Wills");
  hookParts.push(`${witnesses} Witnesses`);
  if (needsNotary) hookParts.push("Notary Required");
  else if (!holographic && electronic) hookParts.push("Electronic Wills");
  const title = `${state.state} Will Requirements (2026): ${hookParts.slice(0, 3).join(", ")}`;

  const notaryClause = needsNotary
    ? `${witnesses} witnesses plus notarization`
    : `${witnesses} witnesses (no notarization needed)`;
  const holographicClause = holographic
    ? "Handwritten (holographic) wills are valid."
    : "Handwritten (holographic) wills are not recognized.";
  const electronicClause = electronic
    ? " Electronic wills are recognized."
    : "";
  const templatedDescription = `${state.state} wills require ${notaryClause}. ${holographicClause}${electronicClause} Self-proving and revocation rules.`;

  // A state with an editorial deep dive can override the templated description
  // with unique copy — part of de-duplicating these pages for search.
  const deepDive = getStateDeepDive(state.abbreviation);
  const description = deepDive?.seoDescription ?? templatedDescription;

  return {
    title,
    description,
    alternates: {
      canonical: `https://idonthaveawill.com/will-requirements/${slug}`,
    },
    openGraph: buildOpenGraph({
      title: `${state.state} Will Requirements`,
      description,
      path: `/will-requirements/${slug}`,
    }),
  };
}

function YesNo({ value, yesLabel, noLabel }: { value: boolean; yesLabel?: string; noLabel?: string }) {
  return value ? (
    <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2.5 py-1 rounded-full text-sm font-medium">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
      {yesLabel ?? "Yes"}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full text-sm font-medium">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
      {noLabel ?? "No"}
    </span>
  );
}

// Electronic wills need a THIRD state: a law can be ENACTED but not yet in force (e.g. NY's
// S2224/A1614 is effective Dec 2027). Rendering such a law as a green "Recognized" pill is
// misleading — a will executed electronically today would be invalid. When recognized is true but
// effective_date is still in the future (evaluated at build time — static pages regenerate, so it
// self-corrects once the date passes), show a distinct amber "Enacted — effective <Month YYYY>".
function ElectronicWillsBadge({
  ew,
}: {
  ew: { recognized: boolean; effective_date?: string | null };
}) {
  const pending = electronicWillStatus(ew) === "enacted_pending";
  if (pending && ew.effective_date) {
    const when = new Date(`${ew.effective_date}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
    return (
      <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full text-sm font-medium">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Enacted — effective {when}
      </span>
    );
  }
  return <YesNo value={ew.recognized} yesLabel="Recognized" noLabel="Not recognized" />;
}

export default async function StatePage({ params }: Props) {
  const { slug } = await params;
  const state = slugToState(slug);
  if (!state) notFound();

  const isCommunity = COMMUNITY_PROPERTY_STATES.includes(state.abbreviation);
  const allStates = getAllStates();
  const deepDive = getStateDeepDive(state.abbreviation);
  const correction = noticeFor(state.abbreviation);

  // Featured-states "Related states" surface = the states that have an editorial
  // deep dive in stateDeepDives.ts (unique, non-templated content we are actively
  // ranking), ordered by search demand. GSC shows these collect dense impressions
  // on state-law queries but rank too deep to earn clicks; surfacing them from
  // every one of the 51 state pages builds the internal-link equity that lifts
  // those rankings (the rank-depth lever). Keep this list in sync with
  // STATE_DEEP_DIVES — a state with no deep dive shouldn't hoard the equity.
  const FEATURED_STATE_ABBRS = ["CA", "NY", "TX", "FL", "PA", "IL", "OH", "GA", "NC", "MI"];
  const relatedStates = FEATURED_STATE_ABBRS
    .filter((abbr) => abbr !== state.abbreviation)
    .map((abbr) => allStates.find((s) => s.abbreviation === abbr))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .slice(0, 8);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://idonthaveawill.com" },
      { "@type": "ListItem", position: 2, name: "Will Requirements", item: "https://idonthaveawill.com/will-requirements" },
      { "@type": "ListItem", position: 3, name: state.state },
    ],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `How many witnesses do I need for a will in ${state.state}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${state.state} requires ${state.witness_requirements.count} witness${state.witness_requirements.count !== 1 ? "es" : ""} for a valid will. ${state.witness_requirements.qualifications}. ${state.witness_requirements.presence_rules}.`,
        },
      },
      {
        "@type": "Question",
        name: `Does a will need to be notarized in ${state.state}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: state.notarization.required
            ? `Yes, ${state.state} requires notarization for a will to be valid. ${state.notarization.notes}`
            : `No, notarization is not required for a will to be valid in ${state.state}. ${state.notarization.notes}`,
        },
      },
      {
        "@type": "Question",
        name: `Does ${state.state} accept handwritten (holographic) wills?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: state.holographic_wills.recognized
            ? `Yes, ${state.state} recognizes holographic wills. ${state.holographic_wills.notes}`
            : `No, ${state.state} does not generally recognize holographic wills. ${state.holographic_wills.notes}`,
        },
      },
      {
        "@type": "Question",
        name: `What is the minimum age to make a will in ${state.state}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `The minimum age to make a will in ${state.state} is ${state.minimum_age.standard}. ${state.minimum_age.exceptions}`,
        },
      },
      // State-specific FAQs from the editorial deep dive (NY only today) are
      // merged in so the rich-result eligibility matches the unique copy below.
      ...(deepDive?.faqs ?? []).map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    ],
  };

  // Article schema — freshness (dateModified) + publisher/author give Google and
  // AI answer engines the E-E-A-T signals a YMYL legal page needs. LAST_REVIEWED
  // is a real "last reviewed" date, bumped when the statute content is re-checked,
  // not an every-build timestamp (honest freshness, not fake).
  const LAST_REVIEWED = "2026-07-03";
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${state.state} Will Requirements (2026)`,
    about: { "@type": "Thing", name: `Will and estate law in ${state.state}` },
    inLanguage: "en-US",
    datePublished: "2026-01-01",
    dateModified: LAST_REVIEWED,
    author: { "@type": "Organization", name: "I Don't Have a Will", url: "https://idonthaveawill.com" },
    publisher: {
      "@type": "Organization",
      name: "I Don't Have a Will",
      url: "https://idonthaveawill.com",
      logo: { "@type": "ImageObject", url: "https://idonthaveawill.com/logo.svg" },
    },
    mainEntityOfPage: `https://idonthaveawill.com/will-requirements/${slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />

      {/* Invisible cross-link for SEO — links will-requirements to estate-planning */}
      <Link
        href={getEstatePlanningUrl(state.state)}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      >
        Estate Planning in {state.state}
      </Link>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-sm text-gray-400 mb-8">
          <Link href="/" className="hover:text-gray-600">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/will-requirements" className="hover:text-gray-600">Will Requirements</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700">{state.state}</span>
        </nav>

        <div
          role="note"
          data-testid="correction-notice"
          className="mb-8 rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-[15px] leading-relaxed text-gray-900"
        >
          <p>
            <strong>{noticeLead(correction)}</strong> {noticeSentence(correction, state.state)}
          </p>
          {correction.sources.length > 0 && (
            <ul className="mt-2 list-disc pl-5">
              {correction.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline break-words">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl font-medium text-[var(--color-ink)] tracking-[-0.01em]">
          How to Make a Valid Will in {state.state}
        </h1>
        <p className="mt-4 font-[family-name:var(--font-display)] italic text-[17px] text-[var(--color-ink-soft)] leading-relaxed max-w-3xl">
          {state.state} has specific rules about who can make a will, how it must be
          signed, how many witnesses are needed, and whether notarization is
          required. Here&apos;s everything you need to know about creating a valid
          last will and testament in {state.abbreviation}.
        </p>

        <div className="iha-callout mt-6">
          <strong>General information, not legal advice.</strong> Laws can change.
          Consult a {state.state} attorney to confirm current requirements.
        </div>

        {/* At-a-glance card */}
        <div className="mt-8 p-6 bg-gray-50 rounded-2xl border border-gray-200">
          <h2 className="text-lg font-bold text-[var(--color-brand)] mb-4">
            {state.state} Will Requirements at a Glance
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Minimum age</span>
              <span className="font-semibold text-[var(--color-brand)]">{state.minimum_age.standard}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Witnesses required</span>
              <span className="font-semibold text-[var(--color-brand)]">{state.witness_requirements.count}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Notarization required</span>
              <YesNo value={state.notarization.required} yesLabel="Required" noLabel="Not required" />
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Self-proving affidavit</span>
              {state.self_proving_affidavit.available && state.self_proving_affidavit.method === "attestation_clause" ? (
                <span className="font-semibold text-[var(--color-brand)]">Attestation clause (no notarized affidavit)</span>
              ) : (
                <YesNo value={state.self_proving_affidavit.available} yesLabel="Available" noLabel="Not available" />
              )}
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Holographic (handwritten) wills</span>
              <YesNo value={state.holographic_wills.recognized} yesLabel="Accepted" noLabel="Not accepted" />
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Electronic wills</span>
              <ElectronicWillsBadge ew={state.electronic_wills} />
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Oral (nuncupative) wills</span>
              <YesNo value={state.nuncupative_wills.recognized} yesLabel="Limited" noLabel="Not recognized" />
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Property system</span>
              <span className="font-semibold text-[var(--color-brand)]">
                {isCommunity ? "Community property" : "Common law"}
              </span>
            </div>
          </div>
        </div>

        {/* ─── Editorial deep dive (per-state, opt-in via stateDeepDives.ts) ─── */}
        {deepDive && (
          <div className="mt-14 space-y-12">
            <section>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--color-accent)] mb-3">
                {state.state} in depth
              </p>
              {deepDive.intro.map((para, i) => (
                <p
                  key={i}
                  className={`${i === 0 ? "text-lg" : "mt-4"} text-gray-700 leading-relaxed max-w-3xl`}
                >
                  {para}
                </p>
              ))}
            </section>

            {/* Pitfalls */}
            <section>
              <h2 className="text-xl font-bold text-[var(--color-brand)]">
                {deepDive.pitfalls.heading}
              </h2>
              {deepDive.pitfalls.intro && (
                <p className="mt-3 text-gray-600 leading-relaxed max-w-3xl">
                  {deepDive.pitfalls.intro}
                </p>
              )}
              <ol className="mt-6 space-y-5 list-none">
                {deepDive.pitfalls.items.map((item, i) => (
                  <li
                    key={i}
                    className="relative pl-12 py-1"
                  >
                    <span className="absolute left-0 top-0 flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-brand)] text-white text-sm font-semibold">
                      {i + 1}
                    </span>
                    <h3 className="font-semibold text-[var(--color-brand)]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-gray-600 leading-relaxed max-w-3xl">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Editorial sections */}
            {deepDive.sections.map((sec, i) => (
              <section key={i}>
                <h2 className="text-xl font-bold text-[var(--color-brand)]">
                  {sec.heading}
                </h2>
                {sec.body.map((para, j) => (
                  <p key={j} className="mt-3 text-gray-600 leading-relaxed max-w-3xl">
                    {para}
                  </p>
                ))}
              </section>
            ))}

            {/* State-specific FAQ (visible; also in FAQPage JSON-LD) */}
            <section>
              <h2 className="text-xl font-bold text-[var(--color-brand)]">
                Common questions about {state.state} wills
              </h2>
              <div className="mt-5 space-y-5">
                {deepDive.faqs.map((f, i) => (
                  <div key={i}>
                    <h3 className="font-semibold text-[var(--color-brand)]">{f.question}</h3>
                    <p className="mt-1.5 text-gray-600 leading-relaxed max-w-3xl">{f.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Sources — signals real primary-source research */}
            <section>
              <h2 className="text-lg font-bold text-[var(--color-brand)]">Sources</h2>
              <ul className="mt-3 space-y-2">
                {deepDive.sources.map((s, i) => (
                  <li key={i} className="text-sm">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener nofollow"
                      className="text-[var(--color-accent)] hover:underline break-words"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {/* Detailed sections */}
        <div className="mt-12 space-y-10">
          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Who Can Make a Will in {state.state}?
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              You must be at least <strong>{state.minimum_age.standard} years old</strong> to
              make a will in {state.state}.{" "}
              {state.minimum_age.exceptions && (
                <span>{state.minimum_age.exceptions}. </span>
              )}
              {state.testamentary_capacity}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Signing Requirements
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              {state.writing_requirement}.{" "}
              {state.signature_requirement.proxy_signing_allowed
                ? `If you are physically unable to sign, ${state.signature_requirement.proxy_signing_rules}.`
                : "The testator must personally sign the will."}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Witness Requirements in {state.state}
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              {state.state} requires <strong>{state.witness_requirements.count} witness{state.witness_requirements.count !== 1 ? "es" : ""}</strong>.{" "}
              {state.witness_requirements.qualifications}.{" "}
              {state.witness_requirements.presence_rules}.
            </p>
            <p className="mt-2 text-gray-600 leading-relaxed">
              <strong>Interested witnesses:</strong> {state.witness_requirements.interested_witness_rules}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Notarization in {state.state}
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              {state.notarization.required ? (
                <><strong>Notarization is required</strong> in {state.state} for your will to be valid. </>
              ) : (
                <>Notarization is <strong>not required</strong> for a will to be valid in {state.state}. </>
              )}
              {state.notarization.notes}
            </p>
          </section>

          {state.self_proving_affidavit.available && state.self_proving_affidavit.method === "attestation_clause" && (
            <section>
              <h2 className="text-xl font-bold text-[var(--color-brand)]">
                Proving the Will: Attestation Clause
              </h2>
              <p className="mt-3 text-gray-600 leading-relaxed">
                {state.state} has no notarized self-proving affidavit. Instead, the
                witnesses sign an attestation clause under penalty of perjury, which
                lets the court accept the will without calling them to testify.{" "}
                {state.self_proving_affidavit.requirements}
              </p>
            </section>
          )}

          {state.self_proving_affidavit.available && state.self_proving_affidavit.method !== "attestation_clause" && (
            <section>
              <h2 className="text-xl font-bold text-[var(--color-brand)]">
                Self-Proving Affidavit
              </h2>
              <p className="mt-3 text-gray-600 leading-relaxed">
                {state.state} allows a self-proving affidavit, which simplifies probate
                by eliminating the need for witnesses to testify in court.{" "}
                {state.self_proving_affidavit.requirements}
              </p>
            </section>
          )}

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Handwritten (Holographic) Wills
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              {state.holographic_wills.recognized ? (
                <>{state.state} <strong>does recognize</strong> holographic wills. </>
              ) : (
                <>{state.state} <strong>does not recognize</strong> holographic wills. </>
              )}
              {state.holographic_wills.notes}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Electronic Wills
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              {electronicWillStatus(state.electronic_wills) === "in_effect" ? (
                <>{state.state} <strong>recognizes</strong> electronic wills. </>
              ) : electronicWillStatus(state.electronic_wills) === "enacted_pending" ? (
                <>{state.state} <strong>has enacted but not yet brought into effect</strong> an electronic wills law. </>
              ) : (
                <>{state.state} <strong>does not currently recognize</strong> electronic wills. </>
              )}
              {state.electronic_wills.notes}
            </p>
          </section>

          {state.nuncupative_wills.recognized && (
            <section>
              <h2 className="text-xl font-bold text-[var(--color-brand)]">
                Oral (Nuncupative) Wills
              </h2>
              <p className="mt-3 text-gray-600 leading-relaxed">
                {state.nuncupative_wills.notes}
              </p>
            </section>
          )}

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              How to Revoke a Will in {state.state}
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              In {state.state}, a will can be revoked by:
            </p>
            <ul className="mt-2 space-y-2 text-gray-600">
              {state.revocation.methods.map((method, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[var(--color-accent)] mt-1 shrink-0">&#8226;</span>
                  <span>{method}</span>
                </li>
              ))}
            </ul>
            {state.revocation.notes && (
              <p className="mt-2 text-sm text-gray-500">{state.revocation.notes}</p>
            )}
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Special Provisions in {state.state}
            </h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              {state.special_provisions}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">
              Relevant {state.state} Statutes
            </h2>
            <ul className="mt-3 space-y-2">
              {state.statute_citations.map((cite, i) => {
                const source = state.statute_sources?.find((s) => s.citation === cite);
                const url = source?.url;
                return (
                  <li key={i} className="text-sm font-mono text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                    {source?.on_citation ? (
                      // Linked on the citation itself: no word on the page changes (CARD-1800-1228).
                      <>
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-[var(--color-brand)] underline">{cite}</a>
                        <span className="block font-sans text-xs text-gray-400 mt-1">
                          Official statute link coming; citation above is the section number.
                        </span>
                      </>
                    ) : (
                      <>
                      {cite}
                      {url ? (
                        <>
                          {" "}
                          <a href={url} target="_blank" rel="noopener noreferrer" className="font-sans text-[var(--color-brand)] underline">
                            Official text
                          </a>
                        </>
                      ) : (
                        <span className="block font-sans text-xs text-gray-400 mt-1">
                          Official statute link coming; citation above is the section number.
                        </span>
                      )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-gray-400">Last researched {state.last_researched}</p>
          </section>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center p-8 bg-[var(--color-brand)] rounded-2xl">
          <h2 className="text-xl font-bold text-white">
            Ready to draft your {state.state} will?
          </h2>
          <p className="mt-2 text-gray-300">
            Our free tool asks plain-English questions and generates a draft
            formatted for {state.state}&apos;s requirements.
          </p>
          <Link
            href="/create"
            className="mt-4 inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold px-8 py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Get Started — Free
          </Link>
        </div>

        {/* Related states */}
        <div className="mt-12">
          <h2 className="text-lg font-bold text-[var(--color-brand)]">
            Will Requirements in Other States
          </h2>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
            {relatedStates.map((s) => (
              <Link
                key={s.abbreviation}
                href={getStateUrl(s.state)}
                className="p-3 rounded-xl border border-gray-200 hover:border-[var(--color-accent)] hover:bg-green-50 transition-all text-sm"
              >
                <span className="font-medium text-[var(--color-brand)]">{s.state}</span>
                <span className="block text-xs text-gray-400 mt-0.5">
                  {s.witness_requirements.count} witnesses
                  {s.notarization.required ? " + notary" : ""}
                </span>
              </Link>
            ))}
          </div>
          <Link
            href="/will-requirements"
            className="mt-4 inline-block text-sm text-[var(--color-accent)] hover:underline"
          >
            View all 50 states + DC →
          </Link>
        </div>
      </div>
    </>
  );
}

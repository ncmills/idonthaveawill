import type { Metadata } from "next";
import { buildOpenGraph } from "@/lib/og";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy policy for idonthaveawill.com. Your names, addresses and amounts never leave your device. We collect anonymous answers and step progress, an optional email, and analytics (PostHog and Vercel Web Analytics).",
  openGraph: buildOpenGraph({
    title: "Privacy Policy",
    description:
      "Privacy policy for idonthaveawill.com. Your names, addresses and amounts never leave your device. We collect anonymous answers and step progress, an optional email, and analytics (PostHog and Vercel Web Analytics).",
    path: "/privacy",
  }),
  alternates: {
    canonical: "https://idonthaveawill.com/privacy",
  },
  // NOTE: index:false — this page is deliberately kept out of the index.
  // It is therefore also OMITTED from src/app/sitemap.ts. Keep the two in sync:
  // if you make this page indexable, re-add its /privacy entry to sitemap.ts.
  robots: {
    index: false,
    follow: true,
  },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-[var(--color-brand)] mb-2">
        Privacy Policy
      </h1>
      <p className="mb-8 text-sm text-gray-500">Last updated December 8, 2026</p>

      <div className="prose prose-gray max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-[var(--color-brand)]">
            Your Personal Details Stay on Your Device
          </h2>
          <p className="text-gray-600 leading-relaxed">
            idonthaveawill.com is designed with privacy as a core principle. The
            names, addresses, beneficiaries, and dollar amounts you enter stay on
            your device. We do not collect, store, or have access to them. We do
            receive a small amount of anonymous information (your state, a few
            yes/no choices, and which step you are on) and, only if you enter it,
            your email address. Each is described below.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--color-brand)]">
            How It Works
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Your will is generated entirely within your web browser using
            JavaScript. Your answers are stored temporarily in your
            browser&apos;s session storage so you don&apos;t lose progress if you
            refresh the page. This data is automatically cleared when you close
            your browser tab. The text of your will, including every name and wish, stays on your
            device and is not sent to us or any third party. The only
            information we receive is what is listed under &ldquo;What We Collect&rdquo; below.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--color-brand)]">
            What We Collect
          </h2>
          <p className="text-gray-600 leading-relaxed mb-3">
            <strong>Email (optional):</strong> Only if you enter it to receive
            annual will review reminders, we store your email address and
            selected state (via /api/subscribe). Nothing else. You can
            unsubscribe at any time.
          </p>
          <p className="text-gray-600 leading-relaxed mb-3">
            <strong>Step progress:</strong> As you move through the form, we
            record which step you reached and which step you left (via
            /api/funnel) so we can see where people get stuck. This contains
            no names, addresses, or amounts.
          </p>
          <p className="text-gray-600 leading-relaxed mb-3">
            <strong>Analytics:</strong> We use two analytics tools, PostHog and
            Vercel Web Analytics, to count visits and page views. Like any web
            service, they receive standard request information such as your
            browser type and IP address. PostHog also sets a first-party cookie.
          </p>
          <p className="text-gray-600 leading-relaxed">
            <strong>Anonymous answers:</strong> When you generate a
            will, we collect anonymized, categorical answers (via /api/stats)
            — for example, which state you selected, your marital status
            category, whether you have children, and whether you included
            certain provisions (like digital assets or pet care). This data contains no names, addresses,
            amounts, or any information that could identify you. We may share
            aggregate statistical reports with third parties.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--color-brand)]">
            What We Never Collect
          </h2>
          <ul className="text-gray-600 leading-relaxed list-disc pl-5 space-y-1">
            <li>Names of any person (you, your spouse, children, beneficiaries, executor)</li>
            <li>Addresses, cities, or counties</li>
            <li>Specific bequest descriptions or dollar amounts</li>
            <li>Any free-text content you enter</li>
          </ul>
          <p className="text-gray-600 leading-relaxed mt-3">
            <strong>The text of your will stays on your device.</strong> The
            will document is generated entirely on your device. We cannot see,
            access, or store your will.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--color-brand)]">
            No Accounts, No Ad Tracking
          </h2>
          <p className="text-gray-600 leading-relaxed">
            We do not require you to create an account. Our analytics tool, PostHog, keeps one random anonymous ID in a first-party cookie and your browser&apos;s storage so we can count return visits; it never holds your name, your will&apos;s contents or anything you type. We do not use advertising cookies or track you across other sites.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--color-brand)]">
            Affiliate Links
          </h2>
          <p className="text-gray-600 leading-relaxed">
            We may include links to attorney referral services or state bar
            associations. Some of these may be affiliate links, meaning we
            receive a referral fee if you use the service. We only recommend
            services we believe are legitimate. Clicking a referral link does
            not share any of your personal information with the referral
            partner — only your state (via the URL) is visible to them.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--color-brand)]">
            Contact
          </h2>
          <p className="text-gray-600 leading-relaxed">
            idonthaveawill.com is operated by Imfrustrated.org, Inc., a New York
            not-for-profit corporation. If you have questions about this privacy
            policy, contact us at info@idonthaveawill.com.
          </p>
        </section>
      </div>
    </div>
  );
}

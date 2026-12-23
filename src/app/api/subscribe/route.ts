import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { isReservedTestEmail } from "@/lib/testEmailGuard";
import { isTestRequest } from "@/lib/test-request";
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;
const AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID;

const ENGINE_TEST_ADDRESS = "belmontmillsllc+sitetest@gmail.com";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const US_STATE_ABBRS = new Set([
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN",
  "IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH",
  "NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT",
  "VT","VA","WA","WV","WI","WY",
]);

// The one place the email_subscribers row is built. The test-flagged round trip and the
// real sign-up both call this, so a column added here lands in both (a column added to
// only one path is how the 2026-11-24..12-20 outage went unseen). Not exported: a Next
// route file may only export handlers.
// No is_test column: email_subscribers has none (its migration,
// 20260925_idhw_email_subscribers_is_test.sql, was never applied), and PostgREST rejects
// the whole row on an unknown column (42703).
function subscriberRow(email: string, validState: string | null) {
  return { email, state: validState, subscribed_at: new Date().toISOString() };
}

export async function POST(request: Request) {
  try {
    const { email: rawEmail, state } = await request.json();

    if (!rawEmail || typeof rawEmail !== "string") {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    const email = rawEmail.trim().toLowerCase();

    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    // Reject RFC-2606 reserved / test / throwaway domains so junk like
    // foo@example.com or foo@mailinator.com never pollutes email_subscribers
    // or the Resend audience.
    const isTest = isTestRequest(request);
    if (!isTest && isReservedTestEmail(email)) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    // Validate state against real US-state/DC list so junk like "XX" / "ZZ" can't
    // pollute Resend or email_subscribers.
    const validState =
      typeof state === "string" && US_STATE_ABBRS.has(state.toUpperCase())
        ? state.toUpperCase()
        : null;

    // Test-flagged request (x-sn-test-run): same success the visitor gets, but
    // nothing is written to email_subscribers or the Resend audience.
    if (isTest) {
      // The one exception, for the engine's core check (2026-12-22): for the single
      // test address only, prove the lead store really accepts a write. Upsert, read
      // the row back, delete it again, and answer { stored: true } only if all of that
      // worked. Any other address sent with the test header still writes nothing.
      // Why: the 2026-11-24..12-20 outage (an unknown column) was invisible to every
      // test-flagged request because they returned above without touching the table.
      if (email !== ENGINE_TEST_ADDRESS) {
        return NextResponse.json({ success: true });
      }
      const written = await supabaseAdmin.from("email_subscribers").upsert(
        subscriberRow(email, validState),
        { onConflict: "email" }
      );
      let stored = false;
      let cleanupFailed = false;
      if (!written.error) {
        try {
          const back = await supabaseAdmin.from("email_subscribers").select("email").eq("email", email).maybeSingle();
          stored = back.data?.email === email;
        } catch (err) {
          console.error("[subscribe] test read-back threw:", err);
          stored = false;
          cleanupFailed = true;
        } finally {
          // Always remove the test row, even if the read-back threw.
          try {
            const del = await supabaseAdmin.from("email_subscribers").delete().eq("email", email);
            if (del?.error) {
              console.error("[subscribe] test row delete failed:", del.error);
              cleanupFailed = true;
            }
          } catch (err) {
            console.error("[subscribe] test row delete threw:", err);
            cleanupFailed = true;
          }
        }
        if (cleanupFailed) stored = false;
      }
      return stored
        ? NextResponse.json({ success: true, stored: true })
        : NextResponse.json({ error: "test store failed" }, { status: 500 });
    }

    // Store in Supabase (primary store)
    let stored = true;
    {
      const { error } = await supabaseAdmin.from("email_subscribers").upsert(
        subscriberRow(email, validState),
        { onConflict: "email" }
      );
      if (error) {
        stored = false;
        console.error("[subscribe] supabase error:", error);
      }
    }

    // Sync to Resend audience (if configured)
    let audienceSynced = false;
    if (AUDIENCE_ID && resend) {
      try {
        const res = await resend.contacts.create({
          email,
          audienceId: AUDIENCE_ID,
          unsubscribed: false,
        });
        audienceSynced = !res?.error;
      } catch (resendErr) {
        // Don't fail the request if Resend sync fails
        console.error("[subscribe] resend sync error:", resendErr);
      }
    }

    // The address stays in the log ONLY when neither durable store has it
    // (upsert failed AND audience sync did not succeed): then the log is the
    // only record of the subscribe. Otherwise no address in logs.
    const outcomes = `state=${validState ?? "-"} stored=${stored} audienceSynced=${audienceSynced}`;
    console.log(
      !stored && !audienceSynced
        ? `[LEAD] subscribe email=${email} ${outcomes}`
        : `[LEAD] subscribe ${outcomes}`
    );
    // email_subscribers is the primary store. If the write failed, say so:
    // answering "signed up" when nothing was stored hid a month of lost sign-ups.
    if (!stored) {
      return NextResponse.json(
        { error: "Failed to subscribe. Please try again." },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[subscribe] error:", error);
    return NextResponse.json(
      { error: "Failed to subscribe. Please try again." },
      { status: 500 }
    );
  }
}

# Held items: idhaw lane (2026-12-18, written after UNBLOCK-ALL-1218)

- Line 2 email capture round trip: Nick approved ONE test sign-up to a site-owned address on 2026-12-18 ("Yes, once"), with the test subscriber removed afterwards. Cleared by: Control runs it (a write to a live list is never run by the lane). Default taken: lane makes no write; notice stays up until Control posts the proof here.
- Line 1, Kentucky electronic wills (KRS 394.702/394.706) and handwritten-proof sentence: no readable source reached. Cleared by: Control (name a source URL or a readable copy). Default taken: KY notice stays up.
- Line 1, Vermont 14 V.S.A. § 108: section URLs return site chrome or 404. Cleared by: Control (name a readable source). Default taken: VT notice stays up.
- Line 1, Georgia, Mississippi, Arkansas: justia and findlaw 403, legislature API 500, MS PDF 404, Arkansas and Lexis pages hold no code text. Cleared by: Control (name a readable source). Default taken: no change to those states.
- Line 4, 48 stale statute rows past 148 days: needs the same sources as above. Cleared by: Control. Default taken: rows unchanged; check-stale-datasets WARN stays.
- Live site reads, all lanes: WebFetch for idonthaveawill.com is gated by a permission prompt that a scheduled run cannot answer (2026-12-19 run 1). Cleared by: Control (allow WebFetch for the lane's live reads, or name another readable route). Default taken: live lines stay NOT MEASURED until cleared.

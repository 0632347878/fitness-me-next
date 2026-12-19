"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { withNext } from "@/lib/safe-next";
import { activePurchase, getPaymentStatus, hasToken } from "../payments.api";
import s from "./PresaleSuccess.module.css";

const POLL_MS = 2000;
const POLL_MAX_MS = 30000;

type View = "checking" | "login" | "founding" | "monthly" | "timeout";

// Never trusts the query string: access is shown only once the backend (which
// learns about payment from the Stripe webhook) reports a confirmed purchase.
export function PresaleSuccess() {
  const [view, setView] = useState<View>("checking");
  const cancelled = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const poll = useCallback(() => {
    if (!hasToken()) {
      setView("login");
      return;
    }
    setView("checking");
    const started = Date.now();
    const tick = async () => {
      try {
        const found = activePurchase(await getPaymentStatus());
        if (cancelled.current) return;
        if (found) {
          setView(found);
          return;
        }
      } catch {
        // Transient error: keep polling until the deadline.
        if (cancelled.current) return;
      }
      if (Date.now() - started >= POLL_MAX_MS) {
        setView("timeout");
        return;
      }
      timer.current = setTimeout(tick, POLL_MS);
    };
    void tick();
  }, []);

  useEffect(() => {
    cancelled.current = false;
    poll();
    return () => {
      cancelled.current = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [poll]);

  return (
    <main className={s.page}>
      <div className={s.card} aria-live="polite">
        <span className={s.logo}>Repwise</span>

        {view === "checking" && (
          <>
            <span className={s.spinner} aria-hidden="true" />
            <h1 className={s.title}>Confirming your payment…</h1>
            <p className={s.body}>This usually takes a few seconds. Keep this page open.</p>
          </>
        )}

        {view === "login" && (
          <>
            <h1 className={s.title}>Log in to see your access</h1>
            <p className={s.body}>Sign in to the account you used at checkout.</p>
            <Link href={withNext("/login", "/presale/success")} className={s.primary}>
              Log in
            </Link>
          </>
        )}

        {view === "founding" && (
          <>
            <span className={s.check} aria-hidden="true">✓</span>
            <h1 className={s.title}>You&apos;re in — founding access active</h1>
            <p className={s.body}>Thanks for backing Repwise early. Your price is locked.</p>
            <Link href="/dashboard" className={s.primary}>Open Repwise</Link>
          </>
        )}

        {view === "monthly" && (
          <>
            <span className={s.check} aria-hidden="true">✓</span>
            <h1 className={s.title}>Subscription active</h1>
            <p className={s.body}>Thanks for backing Repwise early.</p>
            <Link href="/dashboard" className={s.primary}>Open Repwise</Link>
          </>
        )}

        {view === "timeout" && (
          <>
            <h1 className={s.title}>Payment received, activation is taking longer</h1>
            <p className={s.body}>
              Your payment went through, but confirmation is slow. Refresh in a minute — you will not
              be charged twice.
            </p>
            <button type="button" onClick={poll} className={s.primary}>Check again</button>
          </>
        )}
      </div>
    </main>
  );
}

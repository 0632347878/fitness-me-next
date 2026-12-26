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
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = useRef<() => void>(() => {});

  const poll = useCallback(() => {
    if (!hasToken()) {
      setView("login");
      return;
    }
    setView("checking");
    stop.current();
    let alive = true;
    stop.current = () => {
      alive = false;
    };
    const started = Date.now();
    const tick = async () => {
      try {
        const found = activePurchase(await getPaymentStatus());
        if (!alive) return;
        if (found) {
          setView(found);
          return;
        }
      } catch {
        // Transient error: keep polling until the deadline.
        if (!alive) return;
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
    poll();
    return () => {
      stop.current();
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
            <h1 className={s.title}>Activation is taking longer</h1>
            <p className={s.body}>
              If you completed payment, activation can take a minute — you won&apos;t be charged twice.
            </p>
            <button type="button" onClick={poll} className={s.primary}>Check again</button>
          </>
        )}
      </div>
    </main>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import clsx from "clsx";
import Link from "next/link";
import { classifyCheckoutError, createCheckout, hasToken, type CheckoutErrorKind } from "@/features/payments";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { withNext } from "@/lib/safe-next";
import {
  BUILDER,
  CHECKOUT,
  FAQ,
  FEATURES,
  FOOTER,
  HERO,
  MARQUEE,
  PRELAUNCH,
  PREVIEW,
  PRICING,
  REFUND,
  STATUS_LABEL,
  WAITLIST,
  type FeatureIcon,
  type Plan,
} from "../content";
import { useLandingMotion } from "./landing-motion";
import s from "./PresaleLanding.module.css";

const CHECKOUT_ENABLED = isFeatureEnabled("presale-checkout");

// "What happens after I pay?" makes no sense while nobody can pay.
const FAQ_ITEMS = CHECKOUT_ENABLED
  ? FAQ
  : FAQ.map((f) => (f.q === "What happens after I pay?" ? PRELAUNCH.faqAfterPay : f));

/** Stagger index for reveal and entrance animations. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

function scrollToId(id: string) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}

// ─── Headline: words rise out of a mask, the second line carries the gradient ─
function HeroTitle() {
  let i = 0;
  return (
    <h1 id="hero-title" className={s.heroTitle}>
      {HERO.title.map((line, l) => (
        <span key={line} className={s.heroLine}>
          {line.split(" ").map((word) => (
            <span key={word} className={s.wordMask}>
              <span className={clsx(s.word, l === 1 && s.wordHot)} style={at(i++)}>
                {word}
              </span>{" "}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

// ─── Stylised product preview (illustration, not a screenshot) ───────────────
// The demo logs one set at a time, holds on the finished workout, then restarts.
function ProductPreview() {
  const total = PREVIEW.sets.length;
  const [done, setDone] = useState<number>(PREVIEW.initialDone);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setDone((v) => (v >= total ? 0 : v + 1)), 1800);
    return () => clearInterval(id);
  }, [total]);

  const volume = PREVIEW.sets.slice(0, done).reduce((sum, set) => sum + set.kg * set.reps, 0);

  return (
    <figure className={s.previewFigure}>
      {/* Real screenshots: drop files in apps/web/public/presale/ and render them here, e.g.
          <Image src="/presale/set-logger.png" alt="Repwise set logger" width={390} height={844} /> */}
      <div className={s.previewStage} data-tilt>
        <div className={s.previewTilt}>
          <div className={s.previewCard} role="img" aria-label="Illustration of the Repwise set logger">
            <div className={s.previewHead}>
              <div>
                <div className={s.previewSub}>{PREVIEW.program}</div>
                <div className={s.previewWorkout}>{PREVIEW.workout}</div>
                <div className={s.previewSub}>{PREVIEW.position}</div>
              </div>
              <div className={s.previewClock}>
                <div className={s.previewStatus}>{PREVIEW.status}</div>
                <div className={s.previewTime}>{PREVIEW.elapsed}</div>
              </div>
            </div>
            <div className={s.previewActive}>
              <div className={s.previewActiveHead}>
                <div>
                  <div className={s.previewEx}>{PREVIEW.exercise}</div>
                  <div className={s.previewSub}>{PREVIEW.target}</div>
                </div>
                <span className={s.previewCount}>{done}/{total}</span>
              </div>
              <ol className={s.setGrid}>
                {PREVIEW.sets.map((set, i) => (
                  <li key={i} className={s.setTile} data-done={i < done} data-active={i === done}>
                    <span className={s.setFill} style={{ height: `${set.fill}%` }} />
                    <span className={s.setLabel}>
                      <span>{i === done ? "Now" : `Set ${i + 1}`}</span>
                      {i < done && <span className={s.setCheck}>✓</span>}
                    </span>
                    <span className={s.setValue}>
                      <span className={s.setKg}>{set.kg}</span>
                      <span className={s.setReps}>kg × {set.reps}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className={s.previewTotals}>
                <span>{done} {done === 1 ? "set" : "sets"} done</span>
                <span className={s.previewVolume}>{volume} kg</span>
              </div>
            </div>
            <ul className={s.upcoming}>
              {PREVIEW.upcoming.map((e) => (
                <li key={e.name} className={s.upcomingRow}>
                  <div>
                    <div className={s.upcomingName}>{e.name}</div>
                    <div className={s.previewSub}>{e.target}</div>
                  </div>
                  <span className={s.previewSub}>{e.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <figcaption className={s.previewCaption}>{PREVIEW.caption}</figcaption>
    </figure>
  );
}

function Marquee() {
  return (
    <div className={s.marquee} aria-hidden="true">
      <div className={s.marqueeTrack}>
        {/* Two identical halves: the track loops at -50%. */}
        {[0, 1].map((half) => (
          <div key={half} className={s.marqueeHalf}>
            {[...MARQUEE, ...MARQUEE].map((w, i) => (
              <span key={i} className={s.marqueeItem}>{w}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// Strokes use pathLength=1 so CSS can draw them on reveal.
const ICONS: Record<FeatureIcon, string[]> = {
  log: ["M3 9v6", "M6 6v12", "M6 12h12", "M18 6v12", "M21 9v6"],
  library: ["M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14", "M16 16l5 5"],
  programs: ["M4 6h16v14H4z", "M4 10h16", "M8 3v4", "M16 3v4", "M8 15l2.5 2.5L16 13"],
  metrics: ["M3 4v16h18", "M7 15l4-5 3 3 6-7"],
  mobile: ["M7 3h10v18H7z", "M11 18h2"],
  coach: ["M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"],
};

function FeatureGlyph({ icon }: { icon: FeatureIcon }) {
  return (
    <span className={s.featureIcon} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[icon].map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </svg>
    </span>
  );
}

// ─── Waitlist form ──────────────────────────────────────────────────────────
function WaitlistForm({ plan }: { plan: Plan | null }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error" | "limited">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setState("loading");
    try {
      // Straight to the API, not through a Next route: its rate limit needs the visitor's IP.
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: plan ? `repwise-presale-${plan}` : "repwise-presale" }),
        signal: AbortSignal.timeout(8000),
      });
      setState(res.ok ? "done" : res.status === 429 ? "limited" : "error");
    } catch {
      setState("error");
    }
  }

  const failed = state === "error" || state === "limited";

  if (state === "done") {
    return (
      <p id="waitlist-done" tabIndex={-1} className={s.waitlistDone} role="status">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
        </svg>
        {WAITLIST.done}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={s.waitlistForm}>
      {plan && <p className={s.waitlistPicked} role="status">{PRELAUNCH.picked[plan]}</p>}
      <label htmlFor="waitlist-email" className={s.srOnly}>
        {WAITLIST.label}
      </label>
      <input
        id="waitlist-email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        aria-invalid={state === "error"}
        aria-describedby={failed ? "waitlist-error" : undefined}
        className={clsx(s.waitlistInput, failed && s.error)}
      />
      <button type="submit" disabled={state === "loading"} className={s.waitlistBtn}>
        {state === "loading" ? WAITLIST.loading : WAITLIST.submit}
      </button>
      {failed && (
        <p id="waitlist-error" role="alert" className={s.waitlistError}>
          {state === "limited" ? WAITLIST.limited : WAITLIST.error}
        </p>
      )}
    </form>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────
export function PresaleLanding() {
  const [stickyHidden, setStickyHidden] = useState(false);
  const [busyPlan, setBusyPlan] = useState<Plan | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<CheckoutErrorKind | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [waitlistPlan, setWaitlistPlan] = useState<Plan | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const autoStarted = useRef(false);
  const pageRef = useRef<HTMLDivElement>(null);
  useLandingMotion(pageRef);

  // Hide the sticky mobile CTA while pricing or the waitlist is on screen.
  useEffect(() => {
    const targets = ["pricing", "waitlist"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setStickyHidden(visible.size > 0);
    });
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Coming back from Stripe via the browser's back button restores this page
  // from bfcache with the loading state still set.
  useEffect(() => {
    function onShow(e: PageTransitionEvent) {
      if (e.persisted) {
        setBusyPlan(null);
        setRedirecting(false);
      }
    }
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const startCheckout = useCallback(async (plan: Plan) => {
    setCheckoutError(null);
    setBusyPlan(plan);
    try {
      const { url } = await createCheckout(plan);
      setRedirecting(true);
      window.location.assign(url);
    } catch (err) {
      setBusyPlan(null);
      setRedirecting(false);
      // Expired session: the api-client clears the tokens and redirects to /login.
      if (!hasToken()) return;
      setCheckoutError(classifyCheckoutError(err));
    }
  }, []);

  // The message sits above the plan cards, which can be off screen when a button is clicked.
  useEffect(() => {
    if (checkoutError) errorRef.current?.scrollIntoView({ block: "center" });
  }, [checkoutError]);

  // One-shot URL handling: `?checkout=cancel` notice and `?plan=` auto-start after
  // register/login. Both params are removed from the URL so a reload or the back
  // button cannot start checkout again.
  useEffect(() => {
    if (autoStarted.current) return;
    autoStarted.current = true;
    const params = new URLSearchParams(window.location.search);
    const plan = params.get("plan");
    const wasCancelled = params.get("checkout") === "cancel";
    if (!plan && !wasCancelled) return;
    if (wasCancelled) setCancelled(true);
    params.delete("plan");
    params.delete("checkout");
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
    if (CHECKOUT_ENABLED && (plan === "founding" || plan === "monthly") && hasToken()) {
      void startCheckout(plan);
    }
  }, [startCheckout]);

  function dismissCancelled() {
    setCancelled(false);
  }

  // Account first (user decision): logged-out visitors register, then land back here
  // with ?plan= and checkout starts automatically.
  function goPlan(plan: Plan) {
    if (!CHECKOUT_ENABLED) {
      goWaitlist(plan);
      return;
    }
    if (busyPlan) return;
    if (!hasToken()) {
      const next = `/presale?plan=${plan}#pricing`;
      window.location.assign(withNext("/register", next));
      return;
    }
    void startCheckout(plan);
  }

  function goWaitlist(plan: Plan | null) {
    setWaitlistPlan(plan);
    scrollToId("waitlist");
    (document.getElementById("waitlist-email") ?? document.getElementById("waitlist-done"))?.focus({ preventScroll: true });
  }

  function goFounding() {
    goPlan("founding");
  }

  function goMonthly() {
    goPlan("monthly");
  }

  function choose(plan: Plan) {
    if (plan === "founding") goFounding();
    else goMonthly();
  }

  return (
    <div className={s.page} ref={pageRef}>
      <div className={s.scrollBar} aria-hidden="true" />
      <div className={s.aurora} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <header className={s.nav}>
        <span className={s.logo}>Repwise</span>
        <nav aria-label="Page" className={s.navLinks}>
          <a href="#pricing" className={s.navLink}>Pricing</a>
          <a href="#faq" className={s.navLink}>FAQ</a>
          <a href="#pricing" className={s.navCta}>
            See pricing
          </a>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.heroText}>
            <span className={s.heroBadge}>{CHECKOUT_ENABLED ? HERO.badge : PRELAUNCH.badge}</span>
            <HeroTitle />
            <p className={s.heroSubtitle}>{HERO.subtitle}</p>
            <p className={s.heroCoach}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICONS.coach.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
              <span>
                <strong>{HERO.coachLead}</strong>
                {HERO.coachText}
              </span>
            </p>
            <div className={s.heroCtaRow}>
              <button
                type="button"
                onClick={CHECKOUT_ENABLED ? goFounding : () => goWaitlist(null)}
                disabled={busyPlan !== null}
                className={s.primaryCta}
              >
                {CHECKOUT_ENABLED ? HERO.primaryCta : PRELAUNCH.primaryCta}
              </button>
              <button type="button" onClick={() => scrollToId(CHECKOUT_ENABLED ? "waitlist" : "pricing")} className={s.secondaryCta}>
                {CHECKOUT_ENABLED ? HERO.secondaryCta : PRELAUNCH.secondaryCta}
              </button>
            </div>
            <p className={s.heroNote}>
              {CHECKOUT_ENABLED ? `${HERO.accountNote} ${REFUND.title}.` : PRELAUNCH.note}
            </p>
          </div>
          <ProductPreview />
        </section>

        <Marquee />

        {/* Today vs next */}
        <section className={s.section} aria-labelledby="features-title">
          <h2 id="features-title" className={s.sectionTitle} data-reveal>What you get today, and what is next</h2>
          <ul className={s.featuresGrid}>
            {FEATURES.map((f, i) => (
              <li key={f.title} className={s.featureCard} data-icon={f.icon} data-reveal data-glow style={at(i % 3)}>
                <FeatureGlyph icon={f.icon} />
                <span className={s.statusPill} data-status={f.status}>
                  {STATUS_LABEL[f.status]}
                </span>
                <h3 className={s.featureTitle}>{f.title}</h3>
                <p className={s.featureBody}>{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Pricing */}
        <section id="pricing" className={s.section} aria-labelledby="pricing-title">
          <h2 id="pricing-title" className={s.sectionTitle} data-reveal>{PRICING.title}</h2>
          <p className={s.sectionLead}>{PRICING.subtitle}</p>
          {cancelled && (
            <div role="status" className={s.notice}>
              <span>{CHECKOUT.cancelled}</span>
              <button type="button" onClick={dismissCancelled} className={s.noticeClose} aria-label={CHECKOUT.dismiss}>
                ×
              </button>
            </div>
          )}
          {redirecting && (
            <div role="status" className={s.notice}>
              <span>{CHECKOUT.redirecting}</span>
            </div>
          )}
          {checkoutError && (
            <div ref={errorRef} role="alert" className={clsx(s.notice, s.noticeError)}>
              {checkoutError === "already-owned" && (
                <span>
                  {CHECKOUT.alreadyOwned}{" "}
                  <Link href="/dashboard" className={s.noticeLink}>{CHECKOUT.openApp}</Link>
                </span>
              )}
              {checkoutError === "unavailable" && (
                <span>
                  {CHECKOUT.unavailable}{" "}
                  <a href="#waitlist" className={s.noticeLink}>{CHECKOUT.joinWaitlist}</a>
                </span>
              )}
              {checkoutError === "generic" && <span>{CHECKOUT.generic}</span>}
            </div>
          )}
          <div className={s.pricingRow}>
            {PRICING.plans.map((p, i) => (
              <article key={p.id} className={clsx(s.priceCard, p.highlight && s.highlight)} data-reveal data-glow style={at(i)}>
                <div className={s.priceTop}>
                  <h3 className={s.priceEyebrow}>{p.eyebrow}</h3>
                  {p.badge && <span className={s.priceBadge}>{p.badge}</span>}
                </div>
                <p className={s.priceLine}>
                  <span className={s.priceAmount}>{p.price}</span>
                  <span className={s.priceCadence}>{p.cadence}</span>
                </p>
                <ul className={s.priceFeatureList}>
                  {p.features.map((f) => (
                    <li key={f} className={s.priceFeatureItem}>
                      <span className={s.priceCheck} aria-hidden="true">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => choose(p.id)}
                  disabled={busyPlan !== null}
                  aria-busy={busyPlan === p.id}
                  className={clsx(s.priceCta, p.highlight && s.priceCtaMain)}
                >
                  {busyPlan === p.id ? CHECKOUT.busy : CHECKOUT_ENABLED ? p.cta : PRELAUNCH.planCta}
                </button>
              </article>
            ))}
          </div>
          <p className={s.pricingNote}>{CHECKOUT_ENABLED ? PRICING.note : PRELAUNCH.pricingNote}</p>
        </section>

        {/* Refund */}
        <section className={s.section} aria-labelledby="refund-title">
          <div className={s.refund} data-reveal>
            <span className={s.refundMark} aria-hidden="true">✓</span>
            <div>
              <h2 id="refund-title" className={s.refundTitle}>{REFUND.title}</h2>
              <p className={s.refundBody}>{REFUND.body}</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={s.section} aria-labelledby="faq-title">
          <h2 id="faq-title" className={s.sectionTitle} data-reveal>Questions</h2>
          <div className={s.faqList}>
            {FAQ_ITEMS.map((f, i) => (
              <details key={f.q} className={s.faqItem} data-reveal style={at(i)}>
                <summary className={s.faqSummary}>{f.q}</summary>
                <p className={s.faqAnswer}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Builder */}
        <section className={s.section} aria-labelledby="builder-title">
          <div className={s.builder} data-reveal>
            <h2 id="builder-title" className={s.builderTitle}>{BUILDER.title}</h2>
            <p className={s.builderBody}>{BUILDER.body}</p>
          </div>
        </section>

        {/* Waitlist */}
        <section id="waitlist" className={s.section} aria-labelledby="waitlist-title">
          <div className={s.waitlistWrap} data-reveal data-glow>
          <h2 id="waitlist-title" className={s.sectionTitle} data-reveal>{CHECKOUT_ENABLED ? WAITLIST.title : PRELAUNCH.waitlistTitle}</h2>
          <p className={s.sectionLead}>{WAITLIST.body}</p>
          <WaitlistForm plan={waitlistPlan} />
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.footerText}>{FOOTER}</p>
      </footer>

      {/* Sticky CTA, small screens only */}
      <div className={s.sticky} data-hidden={stickyHidden} aria-hidden={stickyHidden}>
        <button type="button" onClick={CHECKOUT_ENABLED ? goFounding : () => goWaitlist(null)} disabled={busyPlan !== null} className={s.stickyBtn} tabIndex={stickyHidden ? -1 : 0}>
          {CHECKOUT_ENABLED ? "Founding access · $49 once" : PRELAUNCH.primaryCta}
        </button>
      </div>
    </div>
  );
}

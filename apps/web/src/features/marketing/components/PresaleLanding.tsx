"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  BUILDER,
  FAQ,
  FEATURES,
  FOOTER,
  HERO,
  PREVIEW,
  PRICING,
  REFUND,
  STATUS_LABEL,
  WAITLIST,
  type Plan,
} from "../content";
import s from "./PresaleLanding.module.css";

function scrollToId(id: string) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}

// ─── Set-log ticker: the app's core loop, cycling sample sets ────────────────
const SAMPLE_SETS = [
  { ex: "Back squat", set: "4×6", load: "100 kg" },
  { ex: "Bench press", set: "3×8", load: "80 kg" },
  { ex: "Deadlift", set: "1×5", load: "140 kg" },
  { ex: "Pull-up", set: "3×10", load: "BW" },
  { ex: "Romanian DL", set: "3×10", load: "60 kg" },
];

function SetLogTicker() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setI((v) => (v + 1) % SAMPLE_SETS.length);
      setN((v) => v + 1);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const set = SAMPLE_SETS[i];

  return (
    <div className={s.ticker} aria-hidden="true">
      <div className={s.tickerCountLabel}>
        Set
        <span key={n} className={s.tickerCount}>
          {String(n).padStart(3, "0")}
        </span>
      </div>
      <div className={s.tickerDivider} />
      <div key={`ex-${i}`} className={s.tickerEx}>
        <div className={s.tickerExName}>{set.ex}</div>
        <div className={s.tickerExMeta}>
          {set.set} <span className={s.dot}>·</span> {set.load}
        </div>
      </div>
    </div>
  );
}

// ─── Stylised product preview (illustration, not a screenshot) ───────────────
function ProductPreview() {
  return (
    <figure className={s.previewFigure}>
      {/* Real screenshots: drop files in apps/web/public/presale/ and render them here, e.g.
          <Image src="/presale/set-logger.png" alt="Repwise set logger" width={390} height={844} /> */}
      <div className={s.previewCard} role="img" aria-label="Illustration of the Repwise set logger">
        <div className={s.previewHead}>
          <div>
            <div className={s.previewEx}>{PREVIEW.exercise}</div>
            <div className={s.previewTarget}>{PREVIEW.target}</div>
          </div>
          <span className={s.previewTag}>Today</span>
        </div>
        <ul className={s.previewRows}>
          {PREVIEW.rows.map((r) => (
            <li key={r.n} className={s.previewRow} data-done={r.done}>
              <span className={s.previewN}>{r.n}</span>
              <span className={s.previewVal}>{r.load}</span>
              <span className={s.previewVal}>× {r.reps}</span>
              <span className={s.previewCheck}>{r.done ? "✓" : ""}</span>
            </li>
          ))}
        </ul>
        <SetLogTicker />
      </div>
      <figcaption className={s.previewCaption}>{PREVIEW.caption}</figcaption>
    </figure>
  );
}

// ─── Waitlist form ──────────────────────────────────────────────────────────
function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setState("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("failed");
      setState("done");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className={s.waitlistDone} role="status">
        {WAITLIST.done}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={s.waitlistForm}>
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
        aria-describedby={state === "error" ? "waitlist-error" : undefined}
        className={clsx(s.waitlistInput, state === "error" && s.error)}
      />
      <button type="submit" disabled={state === "loading"} className={s.waitlistBtn}>
        {state === "loading" ? WAITLIST.loading : WAITLIST.submit}
      </button>
      {state === "error" && (
        <p id="waitlist-error" role="alert" className={s.waitlistError}>
          {WAITLIST.error}
        </p>
      )}
    </form>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────
export function PresaleLanding() {
  const foundingLink = process.env.NEXT_PUBLIC_STRIPE_FOUNDING_LINK;
  const [stickyHidden, setStickyHidden] = useState(false);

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

  // Existing behaviour: Payment Link when configured, otherwise the waitlist.
  // TODO(P3): replace with account -> Stripe Checkout. Release gate: the landing's
  // account/checkout copy is untrue until then (see docs/work-log.md).
  function goFounding() {
    if (foundingLink) {
      window.location.href = foundingLink;
    } else {
      scrollToId("waitlist");
    }
  }

  // TODO(P3): monthly goes through account -> Stripe Checkout (subscription).
  // Until then it must not reuse the $49 Payment Link, so it lands on the waitlist.
  function goMonthly() {
    scrollToId("waitlist");
  }

  function choose(plan: Plan) {
    if (plan === "founding") goFounding();
    else goMonthly();
  }

  return (
    <div className={s.page}>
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
            <span className={s.heroBadge}>{HERO.badge}</span>
            <h1 id="hero-title" className={s.heroTitle}>
              {HERO.title[0]}
              <br />
              {HERO.title[1]}
            </h1>
            <p className={s.heroSubtitle}>{HERO.subtitle}</p>
            <p className={s.heroAudience}>{HERO.audience}</p>
            <p className={s.heroFounding}>{HERO.founding}</p>
            <div className={s.heroCtaRow}>
              <button type="button" onClick={goFounding} className={s.primaryCta}>
                {HERO.primaryCta}
              </button>
              <button type="button" onClick={() => scrollToId("waitlist")} className={s.secondaryCta}>
                {HERO.secondaryCta}
              </button>
            </div>
            <p className={s.heroNote}>
              {HERO.accountNote} {REFUND.title}.
            </p>
          </div>
          <ProductPreview />
        </section>

        {/* Today vs next */}
        <section className={s.section} aria-labelledby="features-title">
          <h2 id="features-title" className={s.sectionTitle}>What you get today, and what is next</h2>
          <ul className={s.featuresGrid}>
            {FEATURES.map((f) => (
              <li key={f.title} className={s.featureCard}>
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
          <h2 id="pricing-title" className={s.sectionTitle}>{PRICING.title}</h2>
          <p className={s.sectionLead}>{PRICING.subtitle}</p>
          <div className={s.pricingRow}>
            {PRICING.plans.map((p) => (
              <article key={p.id} className={clsx(s.priceCard, p.highlight && s.highlight)}>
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
                <button type="button" onClick={() => choose(p.id)} className={clsx(s.priceCta, p.highlight && s.priceCtaMain)}>
                  {p.cta}
                </button>
              </article>
            ))}
          </div>
          <p className={s.pricingNote}>{PRICING.note}</p>
        </section>

        {/* Refund */}
        <section className={s.section} aria-labelledby="refund-title">
          <div className={s.refund}>
            <span className={s.refundMark} aria-hidden="true">✓</span>
            <div>
              <h2 id="refund-title" className={s.refundTitle}>{REFUND.title}</h2>
              <p className={s.refundBody}>{REFUND.body}</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={s.section} aria-labelledby="faq-title">
          <h2 id="faq-title" className={s.sectionTitle}>Questions</h2>
          <div className={s.faqList}>
            {FAQ.map((f) => (
              <details key={f.q} className={s.faqItem}>
                <summary className={s.faqSummary}>{f.q}</summary>
                <p className={s.faqAnswer}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Builder */}
        <section className={s.section} aria-labelledby="builder-title">
          <div className={s.builder}>
            <h2 id="builder-title" className={s.builderTitle}>{BUILDER.title}</h2>
            <p className={s.builderBody}>{BUILDER.body}</p>
          </div>
        </section>

        {/* Waitlist */}
        <section id="waitlist" className={clsx(s.section, s.waitlistWrap)} aria-labelledby="waitlist-title">
          <h2 id="waitlist-title" className={s.sectionTitle}>{WAITLIST.title}</h2>
          <p className={s.sectionLead}>{WAITLIST.body}</p>
          <WaitlistForm />
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.footerText}>{FOOTER}</p>
      </footer>

      {/* Sticky CTA, small screens only */}
      <div className={s.sticky} data-hidden={stickyHidden} aria-hidden={stickyHidden}>
        <button type="button" onClick={goFounding} className={s.stickyBtn} tabIndex={stickyHidden ? -1 : 0}>
          Founding access · $49 once
        </button>
      </div>
    </div>
  );
}

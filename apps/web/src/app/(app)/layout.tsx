"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import { Icon, FmBtn, FmStyles, FmPageLoader } from "@/components/fm";
import { useLang, useT } from "@/lib/lang-context";
import { SettingsProvider, useSettings } from "@/lib/settings-context";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { AccountPopup } from "@/features/settings";
import { useUserProfile } from "@/features/programs";
import { isOnboardingComplete } from "@/features/onboarding";
import { ActiveWorkoutWidget } from "@/features/workouts/components/ActiveWorkoutWidget";
import { AiCoachWidget } from "@/features/ai-coach";
import s from "./layout.module.css";
import { clearAuthTokens, getAccessToken } from "@/lib/auth-storage";

const AI_COACHING_ENABLED = isFeatureEnabled("ai-coaching");

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <AppShell>{children}</AppShell>
    </SettingsProvider>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { lang } = useLang();
  const t = useT();
  const { open: openSettings } = useSettings();
  const { data: profile, isLoading: profileLoading, isError: profileError, refetch } = useUserProfile();
  const onboardingOk = isOnboardingComplete(profile);
  // A failed or pending request (a language switch is a new one) says nothing
  // about onboarding: an open screen stays.
  const [wasOnboarded, setWasOnboarded] = useState(false);
  if (onboardingOk && !wasOnboarded) setWasOnboarded(true);
  const showApp = onboardingOk || (wasOnboarded && profile === undefined);

  const TABS = [
    { href: "/dashboard", label: t.nav.home,      IconComp: Icon.Home },
    { href: "/workouts",  label: t.nav.workouts,  IconComp: Icon.Dumbbell },
    { href: "/programs",  label: lang === "ru" ? "Программы" : "Programs", IconComp: Icon.Chart },
    { href: "/exercises", label: t.nav.exercises, IconComp: Icon.Search },
    { href: "/metrics",   label: t.nav.metrics,   IconComp: Icon.Chart },
  ] as const;

  function handleLogout() {
    clearAuthTokens();
    router.replace("/login");
  }

  useEffect(() => {
    const token = getAccessToken();
    if (!token) { router.replace("/login"); return; }
    // Logged in but hasn't finished onboarding → collect the profile first.
    // Without this, the injury/equipment filters and plan generation run on an
    // empty profile.
    if (!profileLoading && !profileError && !showApp) {
      router.replace("/onboarding");
    }
  }, [router, showApp, profileLoading, profileError]);

  if (profileError && !showApp) {
    return (
      <div className={clsx("app-column", s.loadError)} role="alert">
        <FmStyles />
        <p>{lang === "ru" ? "Не удалось загрузить профиль." : "Could not load your profile."}</p>
        <FmBtn onClick={() => void refetch()}>{lang === "ru" ? "Повторить" : "Retry"}</FmBtn>
        <FmBtn variant="ghost" onClick={handleLogout}>{lang === "ru" ? "Выйти" : "Log out"}</FmBtn>
      </div>
    );
  }

  // Gate the render until onboarding status is known — otherwise the dashboard
  // paints for a frame before the redirect above fires (the flicker).
  if (!showApp) return <FmPageLoader />;

  return (
    <div className={clsx("app-column", s.shell)}>
      <FmStyles />

      <AccountPopup onLogout={handleLogout} />

      {/* Page content */}
      <main className={s.main}>
        {children}
      </main>

      {/* Resume-workout affordance — floats above every page except the
          active session's own page. */}
      <ActiveWorkoutWidget />
      {AI_COACHING_ENABLED && <AiCoachWidget />}

      {/* Bottom Tab Bar */}
      <nav className={s.tabBar}>
        {TABS.map(({ href, label, IconComp }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link key={href} href={href} onClick={(event) => {
              if (!navigator.onLine) {
                event.preventDefault();
                window.location.assign(href);
              }
            }} className={clsx(s.tab, isActive && s.active)}>
              {isActive && <span className={s.tabIndicator} />}
              <IconComp s={20} c="currentColor" />
              <span className={s.tabLabel}>{label}</span>
            </Link>
          );
        })}

        {/* Account button */}
        <button onClick={openSettings} className={clsx(s.tab, s.accountTab)}>
          <Icon.User s={20} c="currentColor" />
          <span className={s.tabLabel}>
            {lang === "ru" ? "Аккаунт" : "Account"}
          </span>
        </button>
      </nav>
    </div>
  );
}

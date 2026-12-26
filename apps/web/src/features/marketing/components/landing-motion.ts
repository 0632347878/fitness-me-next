import { useEffect, type RefObject } from "react";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Drives the landing's scroll reveals and pointer effects for everything inside `ref`.
 *
 * - `[data-reveal]` gets `data-shown` once it scrolls into view. Content is hidden only
 *   after this hook sets `data-motion="on"`, so it stays visible without JS or with
 *   reduced motion.
 * - `[data-glow]` gets `--mx` / `--my` (pointer position, px) for the spotlight.
 * - `[data-tilt]` gets `--rx` / `--ry` (deg) for the 3D tilt.
 */
export function useLandingMotion(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion()) return;

    root.dataset.motion = "on";
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.shown = "";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const cleanups = [() => io.disconnect(), () => delete root.dataset.motion];

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let frame = 0;
      let last: PointerEvent | null = null;
      let tilted: HTMLElement | null = null;

      const resetTilt = () => {
        tilted?.style.removeProperty("--rx");
        tilted?.style.removeProperty("--ry");
        tilted = null;
      };
      const update = () => {
        frame = 0;
        const target = last?.target;
        if (!last || !(target instanceof Element)) return;

        const glow = target.closest<HTMLElement>("[data-glow]");
        if (glow) {
          const r = glow.getBoundingClientRect();
          glow.style.setProperty("--mx", `${last.clientX - r.left}px`);
          glow.style.setProperty("--my", `${last.clientY - r.top}px`);
        }

        const tilt = target.closest<HTMLElement>("[data-tilt]");
        if (tilt !== tilted) resetTilt();
        if (tilt) {
          const r = tilt.getBoundingClientRect();
          tilt.style.setProperty("--ry", `${((last.clientX - r.left) / r.width - 0.5) * 16}deg`);
          tilt.style.setProperty("--rx", `${(0.5 - (last.clientY - r.top) / r.height) * 12}deg`);
          tilted = tilt;
        }
      };
      const onLeave = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        resetTilt();
      };
      const onMove = (e: PointerEvent) => {
        last = e;
        frame ||= requestAnimationFrame(update);
      };
      root.addEventListener("pointermove", onMove, { passive: true });
      root.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        onLeave();
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, [ref]);
}

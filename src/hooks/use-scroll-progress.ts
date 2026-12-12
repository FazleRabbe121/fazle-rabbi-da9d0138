import { useEffect, type RefObject } from "react";

/**
 * Writes the page scroll progress (0 at the top, 1 at the bottom) to the CSS
 * variable `--scroll` on the given element (the document root when omitted).
 */
export function useScrollProgress(target?: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let last = -1;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      const raw = max > 0 ? window.scrollY / max : 0;
      const progress = Math.round(Math.min(1, Math.max(0, raw)) * 1000) / 1000;
      if (progress === last) return;
      last = progress;
      (target?.current ?? root).style.setProperty("--scroll", String(progress));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, enabled]);
}

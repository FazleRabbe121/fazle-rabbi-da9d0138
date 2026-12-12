import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useLocation } from "@tanstack/react-router";
import { useScrollProgress } from "@/hooks/use-scroll-progress";

const ENTRY_KEY = "fr-smoke-entry";

/** Runs before first paint on server-rendered loads, so a repeat visit in the same session never flashes fog. */
const ENTRY_SCRIPT = `(function(){var s=document.currentScript,o=s&&s.previousElementSibling;try{if(sessionStorage.getItem('${ENTRY_KEY}')){window.__smokeEntry='skip';if(o)o.hidden=true}else{sessionStorage.setItem('${ENTRY_KEY}','1');window.__smokeEntry='play'}}catch(e){window.__smokeEntry='play'}})()`;

type Blob = { l: string; t: string; w: string; o: number; d: number; delay: number; dx: string; dy: string; s: number; r: number };

// The first four are the ones kept on phones.
const BLOBS: Blob[] = [
  { l: "-18%", t: "48%", w: "70vmax", o: 0.16, d: 34, delay: -6, dx: "14vw", dy: "-16vh", s: 1.18, r: 14 },
  { l: "52%", t: "56%", w: "64vmax", o: 0.14, d: 41, delay: -18, dx: "-16vw", dy: "-12vh", s: 1.24, r: -18 },
  { l: "18%", t: "-22%", w: "58vmax", o: 0.09, d: 45, delay: -11, dx: "10vw", dy: "-8vh", s: 1.12, r: 10 },
  { l: "-6%", t: "72%", w: "82vmax", o: 0.18, d: 27, delay: -3, dx: "20vw", dy: "-10vh", s: 1.1, r: -8 },
  { l: "62%", t: "4%", w: "52vmax", o: 0.08, d: 38, delay: -22, dx: "-12vw", dy: "-14vh", s: 1.3, r: 22 },
  { l: "30%", t: "36%", w: "60vmax", o: 0.1, d: 30, delay: -14, dx: "-9vw", dy: "-18vh", s: 1.2, r: -12 },
  { l: "-28%", t: "8%", w: "56vmax", o: 0.09, d: 43, delay: -27, dx: "16vw", dy: "-9vh", s: 1.16, r: 16 },
  { l: "70%", t: "66%", w: "66vmax", o: 0.13, d: 22, delay: -9, dx: "-18vw", dy: "-13vh", s: 1.14, r: -20 },
];

function blobStyle(b: Blob): CSSProperties {
  return {
    "--l": b.l, "--t": b.t, "--w": b.w, "--o": b.o, "--d": `${b.d}s`, "--delay": `${b.delay}s`,
    "--dx": b.dx, "--dy": b.dy, "--s": b.s, "--r": `${b.r}deg`,
  } as CSSProperties;
}

/**
 * Decorative dry-ice fog. Mounted once in the root layout; purely presentational
 * (aria-hidden, pointer-events: none) and sits behind text and controls.
 */
export function SmokeLayer() {
  const active = useLocation({ select: (l) => l.pathname === "/" });
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [entryDone, setEntryDone] = useState(false);

  useScrollProgress(layerRef, active);

  // Section fog dividers and the "content above fog" rule only apply while the layer is showing.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-smoke", active);
    return () => document.documentElement.removeAttribute("data-smoke");
  }, [active]);

  // Once per session. The inline script decides on server-rendered loads; this covers client-only renders.
  useLayoutEffect(() => {
    const w = window as Window & { __smokeEntry?: string };
    if (w.__smokeEntry === "skip") setEntryDone(true);
    if (w.__smokeEntry !== undefined) return;
    w.__smokeEntry = "play";
    try {
      if (sessionStorage.getItem(ENTRY_KEY)) {
        w.__smokeEntry = "skip";
        setEntryDone(true);
      } else sessionStorage.setItem(ENTRY_KEY, "1");
    } catch {
      /* storage unavailable: just play the entry once */
    }
  }, []);

  return (
    <>
      <div ref={layerRef} className="smoke-layer" aria-hidden="true" hidden={!active}>
        <div className="smoke-blobs">
          {BLOBS.map((b, i) => <span key={i} className="smoke-blob" style={blobStyle(b)} />)}
        </div>
        <div className="smoke-bank" />
      </div>
      {!entryDone && (
        <>
          <div
            className="smoke-entry"
            aria-hidden="true"
            suppressHydrationWarning
            onAnimationEnd={(e) => { if (e.animationName === "smoke-entry-clear") setEntryDone(true); }}
          />
          <script dangerouslySetInnerHTML={{ __html: ENTRY_SCRIPT }} />
        </>
      )}
    </>
  );
}

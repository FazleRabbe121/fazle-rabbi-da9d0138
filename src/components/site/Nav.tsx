import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Monogram } from "./Monogram";

export const NAV = [
  { id: "about", label: "About" },
  { id: "events", label: "Events" },
  { id: "experience", label: "Experience" },
  { id: "expertise", label: "Expertise" },
  { id: "signature", label: "Cocktails" },
  { id: "gallery", label: "Gallery" },
  { id: "certifications", label: "Credentials" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);

  const navLinkClass =
    "relative whitespace-nowrap py-1 font-display text-[0.68rem] font-medium uppercase tracking-[0.22em] text-foreground/80 transition-colors duration-300 hover:text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-primary/20 bg-background/90 shadow-gold backdrop-blur-xl"
          : "bg-linear-to-b from-background/85 via-background/40 to-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a href="#top" className="group flex shrink-0 items-center gap-3" aria-label="Fazle Rabbi — back to top">
          <Monogram className="h-9 w-9 transition-colors duration-300 group-hover:border-primary" />
          <span className="hidden font-display text-xs font-semibold uppercase tracking-[0.35em] text-foreground transition-colors duration-300 group-hover:text-primary sm:inline">
            Fazle Rabbi
          </span>
        </a>
        <ul className="hidden items-center gap-4 xl:gap-5 lg:flex">
          {NAV.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} className={navLinkClass}>{n.label}</a>
            </li>
          ))}
          <li aria-hidden="true" className="h-4 w-px bg-primary/25" />
          <li>
            <Link to="/dashboard" className={navLinkClass}>Recipes</Link>
          </li>
          <li>
            <Link
              to="/zenvik-agent"
              className="inline-flex shrink-0 whitespace-nowrap items-center rounded-full border border-primary/45 bg-primary/10 px-3.5 py-1.5 font-display text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-primary transition-all duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              ZENVIK AI
            </Link>
          </li>
        </ul>
        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-primary/30 bg-background/60 text-foreground transition-colors hover:border-primary hover:text-primary lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>
      {scrolled && <div aria-hidden="true" className="gold-rule opacity-45" />}
      {open && (
        <div className="fixed inset-0 top-[72px] z-40 overflow-y-auto border-t border-primary/20 bg-background/98 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-sm flex-col items-center px-6 py-10">
            <ul className="flex w-full flex-col items-center gap-5">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    onClick={() => setOpen(false)}
                    href={`#${n.id}`}
                    className="font-display text-xs font-medium uppercase tracking-[0.32em] text-foreground/90 transition-colors hover:text-primary"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
            <div aria-hidden="true" className="gold-rule my-7 w-32 opacity-60" />
            <ul className="flex flex-col items-center gap-5">
              <li>
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="font-display text-xs font-medium uppercase tracking-[0.32em] text-muted-foreground transition-colors hover:text-primary"
                >
                  Recipes
                </Link>
              </li>
              <li>
                <Link
                  to="/zenvik-agent"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center rounded-full border border-primary/50 bg-primary/10 px-6 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.28em] text-primary transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  ZENVIK AI
                </Link>
              </li>
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLang } from "../i18n/useLang";

const IDS = ["home", "about", "projects", "services", "contact"];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLang();

  useEffect(() => {
    if (!open) return;
    const outside = (e) => !root.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const go = (id) => {
    setOpen(false);
    if (id === "home") {
      if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
      else router.push("/");
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else router.push(`/#${id}`);
  };

  const bar =
    "absolute h-0.5 w-6 rounded-full bg-gray-800 dark:bg-white transition-all duration-300";

  return (
    <div ref={root} className="lg:hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Menu"
        aria-expanded={open}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl active:scale-90 transition-transform"
      >
        <span className={`${bar} ${open ? "rotate-45" : "-translate-y-2"}`} />
        <span className={`${bar} ${open ? "scale-x-0 opacity-0" : ""}`} />
        <span className={`${bar} ${open ? "-rotate-45" : "translate-y-2"}`} />
      </button>

      <nav
        className={`absolute right-3 top-[5.25rem] w-64 origin-top-right rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl transition-all duration-300 dark:border-white/10 dark:bg-[#1e1e20] ${
          open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
        }`}
      >
        {IDS.map((id, i) => (
          <button
            key={id}
            onClick={() => go(id)}
            style={{ transitionDelay: open ? `${i * 50 + 60}ms` : "0ms" }}
            className={`block w-full rounded-xl px-4 py-3 text-left font-semibold text-gray-800 transition-all duration-300 hover:bg-amber-500/10 hover:text-amber-500 dark:text-gray-200 ${
              open ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
            }`}
          >
            {t(id)}
          </button>
        ))}
      </nav>
    </div>
  );
}

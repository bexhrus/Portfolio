"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/i18n/useLang";
import { siteConfig } from "@/config/site";
import styles from "./footer.module.css";

const sections = [["projects", "projects"], ["about", "nav_about"], ["skills", "nav_skills"], ["services", "services"], ["contact", "contact"]];
const backToTop = { uz: "Tepaga qaytish", en: "Back to top", ru: "Наверх" };

/** @param {number} value */
function clampProgress(value) {
  return Math.min(1, Math.max(0, value));
}

export default function Footer() {
  const { lang, t } = useLang();
  const pathname = usePathname();
  const footer = useRef(null);

  useEffect(() => {
    const panel = /** @type {HTMLElement | null} */ (document.querySelector("#contact .contact-panel"));
    const glass = footer.current;
    if (pathname !== "/" || !(panel instanceof HTMLElement) || !(glass instanceof HTMLElement)) return;

    const section = panel.closest("#contact");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = -1;

    function update() {
      frame = 0;
      const height = glass.offsetHeight;
      const visible = window.innerHeight - (glass.offsetTop - window.scrollY);
      const start = Math.min(52, height * .3);
      const progress = clampProgress((visible + start) / (height + start));
      if (progress === previous) return;
      previous = progress;
      panel.style.setProperty("--contact-shrink", `${clampProgress(progress / .66)}`);
      glass.style.setProperty("--footer-enter", `${clampProgress((progress - .35) / .65)}`);
    }

    function schedule() {
      if (!frame && !reduced.matches) frame = window.requestAnimationFrame(update);
    }

    function configure() {
      const enabled = !reduced.matches;
      glass.classList.toggle(styles.glass, enabled);
      panel.classList.toggle(styles.contact, enabled);
      section?.classList.toggle(styles.approach, enabled);
      previous = -1;
      schedule();
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(glass);
    resize.observe(panel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", configure);
    configure();

    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", configure);
      glass.classList.remove(styles.glass);
      glass.style.removeProperty("--footer-enter");
      panel.classList.remove(styles.contact);
      panel.style.removeProperty("--contact-shrink");
      section?.classList.remove(styles.approach);
    };
  }, [pathname]);

  return (
    <footer ref={footer} className={`site-footer ${styles.footer}`}>
      <div className="wrap footer-inner">
        <Link className="wordmark" href="/" aria-label={`Behruz. · ${t("home")}`}>
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>Behruz<span className="brand-period">.</span></span>
        </Link>
        <nav className="footer-links" aria-label={t("quick_links")}>
          {sections.map(([id, label]) => <Link key={id} href={`/#${id}`}>{t(label)}</Link>)}
        </nav>
        <div className="footer-social" aria-label={t("socials")}>
          {["github", "telegram", "instagram"].map((name) => (
            <a key={name} href={siteConfig[name]} target="_blank" rel="noreferrer">
              {name === "github" ? "GitHub" : name[0].toUpperCase() + name.slice(1)}
            </a>
          ))}
        </div>
      </div>
      <div className={`wrap footer-bottom ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} {siteConfig.name}</span>
        <span>{t("rights_reserved")}</span>
        {pathname === "/" && <a href="#top" className={styles.backToTop}>{backToTop[lang]}</a>}
      </div>
    </footer>
  );
}

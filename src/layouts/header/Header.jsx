"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuMoon, LuSun, LuUserRound } from "react-icons/lu";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import { useLang } from "@/components/i18n/useLang";
import { useTheme } from "@/components/theme/theme-settings/useTheme";
import styles from "./header.module.css";

const sections = ["projects", "about", "skills", "services", "contact"];
const accountLabels = { uz: "Kabinet", en: "Account", ru: "Аккаунт" };
const navLabels = { uz: "Asosiy menyu", en: "Main navigation", ru: "Главное меню" };
const themeLabels = { uz: "Rang mavzusini almashtirish", en: "Change color theme", ru: "Сменить тему" };
const skipLabels = { uz: "Asosiy mazmunga o‘tish", en: "Skip to content", ru: "Перейти к содержимому" };

export default function Header() {
  const { lang, t } = useLang();
  const { dark, toggleTheme } = useTheme();
  const pathname = usePathname();
  const header = useRef(null);
  const [visibleSection, setVisibleSection] = useState("");

  useEffect(() => {
    if (pathname !== "/") return;
    const targets = Array.from(document.querySelectorAll("main [id]"))
      .filter((target) => sections.includes(target.id)).reverse();
    let frame = 0;
    function update() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const boundary = (header.current?.getBoundingClientRect().bottom || 0) + 20;
        const current = targets.find((section) => section.getBoundingClientRect().top <= boundary);
        setVisibleSection(current?.id || "");
      });
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main-content">{skipLabels[lang]}</a>
      <header className={`site-header ${styles.header}`} ref={header}>
        <div className={`wrap ${styles.inner}`}>
          <Link href="/" className="wordmark" aria-label={`Behruz. · ${t("home")}`}>
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>Behruz<span className="brand-period">.</span></span>
          </Link>
          <nav className={`main-nav ${styles.nav}`} aria-label={navLabels[lang]}>
            {sections.map((section) => {
              const active = pathname === "/" && visibleSection === section;
              return (
                <a key={section} href={pathname === "/" ? `#${section}` : `/#${section}`} aria-current={active ? "location" : undefined}>
                  {t(section === "about" ? "nav_about" : section === "skills" ? "nav_skills" : section)}
                </a>
              );
            })}
          </nav>
          <div className={styles.tools}>
            <LanguageSwitcher />
            <button className={`icon-button ${styles.theme}`} type="button" aria-label={themeLabels[lang]} aria-pressed={!dark} onClick={toggleTheme}>
              {dark ? <LuSun aria-hidden="true" /> : <LuMoon aria-hidden="true" />}
            </button>
            <Link className={styles.account} href="/account" prefetch={false} aria-label={accountLabels[lang]}>
              <LuUserRound aria-hidden="true" />
              <span>{accountLabels[lang]}</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

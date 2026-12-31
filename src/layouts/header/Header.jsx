"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuArrowUpRight, LuGlobe, LuMoon, LuSun, LuUserRound } from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";
import { useTheme } from "@/components/theme/theme-settings/useTheme";

const sections = ["projects", "about", "services", "contact"];
const languages = { uz: "O‘zbekcha", en: "English", ru: "Русский" };
const accountLabels = { uz: "Kabinet", en: "Account", ru: "Аккаунт" };
const navLabels = { uz: "Asosiy menyu", en: "Main navigation", ru: "Главное меню" };
const languageLabels = { uz: "Sayt tili", en: "Site language", ru: "Язык сайта" };
const themeLabels = { uz: "Rang mavzusini almashtirish", en: "Change color theme", ru: "Сменить тему" };
const skipLabels = { uz: "Asosiy mazmunga o‘tish", en: "Skip to content", ru: "Перейти к содержимому" };

export default function Header() {
  const { lang, setLang, t } = useLang();
  const { dark, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [visibleSection, setVisibleSection] = useState("");

  useEffect(() => {
    if (pathname !== "/") return;
    const header = document.querySelector(".site-header");
    const targets = sections.map((name) => document.getElementById(name)).filter(Boolean).reverse();
    let frame = 0;
    function update() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (window.scrollY < 170) {
          setVisibleSection("");
          return;
        }
        const boundary = (header?.getBoundingClientRect().height || 75) + 58;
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
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="wordmark" aria-label={`Behruz. · ${t("home")}`}>
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>Behruz<span className="brand-period">.</span></span>
          </Link>
          <nav className="main-nav" aria-label={navLabels[lang]}>
            {sections.map((section) => {
              const active = pathname === "/" ? visibleSection === section : pathname === "/about" && section === "about";
              return (
                <a key={section} href={pathname === "/" ? `#${section}` : `/#${section}`} aria-current={active ? "location" : undefined}>
                  {t(section)}
                </a>
              );
            })}
          </nav>
          <div className="header-tools">
            <label className="language-control">
              <LuGlobe aria-hidden="true" />
              <select aria-label={languageLabels[lang]} value={lang} onChange={(event) => setLang(event.target.value)}>
                {Object.entries(languages).map(([code, name]) => <option key={code} value={code} aria-label={`${code.toUpperCase()} · ${name}`}>{code.toUpperCase()}</option>)}
              </select>
            </label>
            <button className="icon-button theme-button" type="button" aria-label={themeLabels[lang]} aria-pressed={!dark} onClick={toggleTheme}>
              {dark ? <LuSun aria-hidden="true" /> : <LuMoon aria-hidden="true" />}
            </button>
            <Link className="account-button" href="/account" prefetch={false} aria-label={accountLabels[lang]}>
              <LuUserRound className="account-icon" aria-hidden="true" />
              <span>{accountLabels[lang]}</span>
              <LuArrowUpRight className="account-arrow" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

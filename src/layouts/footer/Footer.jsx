"use client";

import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";
import { siteConfig } from "@/config/site";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <Link className="wordmark" href="/" aria-label={`Behruz. · ${t("home")}`}>
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>Behruz<span className="brand-period">.</span></span>
        </Link>
        <nav className="footer-links" aria-label={t("quick_links")}>
          {["projects", "about", "services", "contact"].map((name) => <Link key={name} href={`/#${name}`}>{t(name)}</Link>)}
        </nav>
        <div className="footer-social" aria-label={t("socials")}>
          {["github", "telegram", "instagram"].map((name) => (
            <a key={name} href={siteConfig[name]} target="_blank" rel="noreferrer">
              {name === "github" ? "GitHub" : name[0].toUpperCase() + name.slice(1)}<LuArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
      <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} {siteConfig.name}</span><span>{t("rights_reserved")}</span></div>
    </footer>
  );
}

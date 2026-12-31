"use client";

import { useRef, useState } from "react";
import { LuArrowUpRight, LuCheck, LuCopy } from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";
import { siteConfig } from "@/config/site";

const copy = {
  uz: { title: "G‘oyangiz bormi?", accent: "Gaplashamiz.", order: "Buyurtma berish", copy: "Nusxalash", error: "Nusxa olinmadi" },
  en: { title: "Have an idea?", accent: "Let’s talk.", order: "Start a project", copy: "Copy", error: "Unable to copy" },
  ru: { title: "Есть идея?", accent: "Обсудим.", order: "Сделать заказ", copy: "Копировать", error: "Не удалось скопировать" },
};

export default function Contact() {
  const { lang, t } = useLang();
  const text = copy[lang];
  const [notice, setNotice] = useState("");
  const reset = useRef(null);

  async function copyContact(value) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice(value);
    } catch {
      setNotice("error");
    }
    window.clearTimeout(reset.current);
    reset.current = window.setTimeout(() => setNotice(""), 2400);
  }

  return (
    <section id="contact" className="wrap section-space contact-section" aria-labelledby="contact-title">
      <div className="contact-panel" data-reveal>
        <div>
          <p className="eyebrow"><span className="eyebrow-line" />{t("contact")}</p>
          <h2 className="section-heading" id="contact-title">{text.title}<br /><em>{text.accent}</em></h2>
          <div className="hero-actions">
            <a className="button" href="#order">{text.order}<LuArrowUpRight aria-hidden="true" /></a>
            <a className="button button-secondary" href={siteConfig.telegram} target="_blank" rel="noreferrer">Telegram<LuArrowUpRight aria-hidden="true" /></a>
          </div>
        </div>
        <dl className="contact-list">
          {[
            { name: t("email"), value: siteConfig.email, href: `mailto:${siteConfig.email}` },
            { name: t("phone"), value: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/[^+\d]/g, "")}` },
          ].map(({ name, value, href }) => (
            <div className="contact-list-row" key={name}>
              <dt>{name}</dt>
              <dd>
                <a href={href}>{value}</a>
                <button className="icon-button" type="button" onClick={() => copyContact(value)} aria-label={`${text.copy} · ${name}`}>
                  {notice === value ? <LuCheck aria-hidden="true" /> : <LuCopy aria-hidden="true" />}
                </button>
              </dd>
            </div>
          ))}
        </dl>
        <p className="sr-only" role="status">{notice === "error" ? text.error : notice && t("copied")}</p>
      </div>
    </section>
  );
}

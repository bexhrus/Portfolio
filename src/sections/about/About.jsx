"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LuArrowDown, LuArrowDownRight, LuArrowRight, LuArrowUpRight,
  LuBraces, LuLayers3, LuSparkles,
} from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";
import { siteConfig } from "@/config/site";

const copy = {
  uz: {
    role: "Frontend dasturchi · AI bilan ishlash",
    headline: ["Raqamli g‘oyalarni", "jonlantiraman."],
    intro: "Men Behruz G‘ayratov. Tezkor, qulay veb-saytlar yarataman va AI vositalarini amaliy vazifalarda qo‘llayman.",
    work: "Loyihalarni ko‘rish",
    start: "Buyurtma berish",
    scroll: "Pastga",
    expertise: "Nimalar bilan ishlayman",
    aboutTitle: "Dizayndan ishlaydigan mahsulotgacha.",
    about: "Men onlayn do‘konlar va veb-ilovalar yarataman. Ish jarayonida interfeys, moslashuvchanlik va tezlikka birdek e’tibor beraman.",
    aiLevel: "O‘rta daraja",
    frontend: "Frontend",
    frontendText: "React, Next.js va TypeScript yordamida komponentlar va tezkor interfeyslar.",
    ai: "AI bilan ishlash",
    aiText: "Prompt tuzish, kodni tahlil qilish va AI natijasini mustaqil tekshirish.",
    delivery: "Ishga tushirish",
    deliveryText: "Ma’lumotlar bazasi, autentifikatsiya va loyiha joylashuvi.",
  },
  en: {
    role: "Frontend developer · AI practitioner",
    headline: ["I bring digital", "ideas to life."],
    intro: "I’m Behruz G‘ayratov. I build fast, usable websites and apply AI tools to practical development tasks.",
    work: "Explore projects",
    start: "Start a project",
    scroll: "Scroll",
    expertise: "What I work with",
    aboutTitle: "From design to working product.",
    about: "I build online stores and web applications with equal attention to the interface, responsiveness, and performance.",
    aiLevel: "Intermediate",
    frontend: "Frontend",
    frontendText: "Components and fast interfaces with React, Next.js, and TypeScript.",
    ai: "Applied AI",
    aiText: "Prompt design, code analysis, and independent verification of AI output.",
    delivery: "Delivery",
    deliveryText: "Databases, authentication, and deployment.",
  },
  ru: {
    role: "Фронтенд-разработчик · Работа с ИИ",
    headline: ["Воплощаю", "цифровые идеи."],
    intro: "Я Бехруз Гайратов. Создаю быстрые, удобные сайты и применяю инструменты ИИ в разработке.",
    work: "Смотреть проекты",
    start: "Сделать заказ",
    scroll: "Вниз",
    expertise: "Мои компетенции",
    aboutTitle: "От дизайна до работающего продукта.",
    about: "Создаю интернет-магазины и веб-приложения. Уделяю внимание интерфейсу, адаптивности и скорости.",
    aiLevel: "Средний уровень",
    frontend: "Фронтенд",
    frontendText: "Компоненты и быстрые интерфейсы на React, Next.js и TypeScript.",
    ai: "Работа с ИИ",
    aiText: "Написание промптов, анализ кода и самостоятельная проверка результатов ИИ.",
    delivery: "Запуск",
    deliveryText: "Базы данных, аутентификация и деплой.",
  },
};

const stack = ["React", "Next.js", "TypeScript", "Tailwind CSS", "Supabase"];

export function HomeIntro() {
  const { lang, t } = useLang();
  const text = copy[lang];
  const [available, setAvailable] = useState(siteConfig.availableForWork);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/status", { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (typeof data.isOpenForWork === "boolean") setAvailable(data.isOpenForWork);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <section className="hero wrap" id="home" aria-labelledby="hero-title">
      <div className="hero-stage">
        <div className="hero-art" aria-hidden="true">
          <span className="hero-orbit hero-orbit-one" />
          <span className="hero-orbit hero-orbit-two" />
          <div className="hero-image-frame">
            <Image src="/art/prism.webp" fill loading="eager" fetchPriority="high" sizes="(max-width: 760px) 69vw, (max-width: 1000px) 62vw, 690px" alt="" />
          </div>
          <span className="prism-lens" />
          <span className="art-cross art-cross-top" />
          <span className="art-cross art-cross-bottom" />
        </div>
        <div className="hero-content">
          <p className="eyebrow"><span className="eyebrow-line" />{text.role}</p>
          <h1 id="hero-title">{text.headline[0]} <em>{text.headline[1]}</em></h1>
          <p className="hero-description">{text.intro}</p>
          <div className="hero-actions">
            <a href="#projects" className="button">{text.work}<LuArrowDownRight aria-hidden="true" /></a>
            <a href="#order" className="button button-secondary">{text.start}<LuArrowUpRight aria-hidden="true" /></a>
          </div>
          <div className="hero-status">
            <span className={`status-dot ${available ? "" : "status-dot-busy"}`} aria-hidden="true" />
            {t(available ? "status_open" : "status_busy")}
          </div>
        </div>
      </div>
      <div className="hero-tray">
        <ul aria-label={t("technical_skills")}>
          {stack.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
        <a className="scroll-cue" href="#projects">{text.scroll}<LuArrowDown aria-hidden="true" /></a>
      </div>
    </section>
  );
}

export default function About({ standalone = false }) {
  const { lang, t } = useLang();
  const text = copy[lang];
  const Title = standalone ? "h1" : "h2";
  const cards = [
    { Icon: LuBraces, title: text.frontend, description: text.frontendText },
    { Icon: LuSparkles, title: text.ai, description: text.aiText, level: text.aiLevel },
    { Icon: LuLayers3, title: text.delivery, description: text.deliveryText },
  ];

  return (
    <section className={`wrap section-space about-section ${standalone ? "about-standalone" : ""}`} id="about" aria-labelledby="about-title">
      <div className="about-panel surface" data-reveal>
        <div className="about-lead">
          <p className="eyebrow"><span className="eyebrow-line" />{t("about")}</p>
          <Title className="section-heading" id="about-title">{text.aboutTitle}</Title>
          <p>{text.about}</p>
          {standalone ? (
            <ul className="about-skills">
              {["ai_1", "ai_2", "ai_3"].map((key) => <li key={key}>{t(key)}</li>)}
            </ul>
          ) : (
            <Link className="text-link" href="/about">{t("read_more")}<LuArrowRight aria-hidden="true" /></Link>
          )}
          {siteConfig.cvUrl && <a className="text-link" href={siteConfig.cvUrl} download>{t("cta_cv")}<LuArrowDown aria-hidden="true" /></a>}
        </div>
        <ul className="capability-list" aria-label={text.expertise}>
          {cards.map(({ Icon, title, description, level }) => (
            <li key={title}>
              <div className="capability-icon"><Icon aria-hidden="true" /></div>
              <div><h3>{title}{level && <span>{level}</span>}</h3><p>{description}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

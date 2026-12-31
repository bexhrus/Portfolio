"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { LuBraces, LuLayers3, LuSparkles } from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";
import { siteConfig } from "@/config/site";
import PrismLens from "./PrismLens";
import styles from "./about.module.css";

const copy = {
  uz: {
    role: "Frontend dasturchi",
    headline: "Behruz G‘ayratov",
    intro: "Onlayn do‘kon va veb-ilovalar yarataman. AI vositalarini ishlab chiqishda o‘rta darajada qo‘llayman.",
    work: "Loyihalarni ko‘rish",
    start: "Buyurtma berish",
    expertise: "Nimalar bilan ishlayman",
    aboutTitle: "Men haqimda",
    about: "LUMEN, Velóura va Zarhal — mening savdo loyihalarim. Bu ishlar katalog va mahsulot sahifalaridan tortib hisobga kirish va buyurtma jarayonlarigacha bo‘lgan vazifalarni qamrab oladi.",
    frontend: "Frontend",
    frontendText: "React, Next.js va TypeScript bilan moslashuvchan interfeyslar yarataman va yuklanish tezligini o‘lchayman.",
    ai: "AI bilan ishlash",
    aiText: "AI vositalari bilan o‘rta darajada ishlayman. Prompt tuzaman, kodni tahlil qilaman va natijani tekshiraman.",
    delivery: "Ishga tushirish",
    deliveryText: "Autentifikatsiya va ma’lumotlar bazasini ulayman, loyihalarni Vercel’da ishga tushiraman.",
  },
  en: {
    role: "Frontend developer",
    headline: "Behruz G‘ayratov",
    intro: "I build online stores and web apps, and use AI tools at an intermediate level in my development workflow.",
    work: "Explore projects",
    start: "Start a project",
    expertise: "What I work with",
    aboutTitle: "About me",
    about: "LUMEN, Velóura, and Zarhal are my e-commerce projects. The work covers storefront catalogs and product pages, customer sign-in, and order flows.",
    frontend: "Frontend",
    frontendText: "I build responsive interfaces with React, Next.js, and TypeScript and measure loading performance.",
    ai: "Applied AI",
    aiText: "I use AI tools at an intermediate level for prompt writing and code analysis, then verify the results.",
    delivery: "Delivery",
    deliveryText: "I integrate authentication and databases, and deploy projects to Vercel.",
  },
  ru: {
    role: "Фронтенд-разработчик",
    headline: "Бехруз Гайратов",
    intro: "Создаю интернет-магазины и веб-приложения. Использую инструменты ИИ в разработке на среднем уровне.",
    work: "Смотреть проекты",
    start: "Сделать заказ",
    expertise: "Мои компетенции",
    aboutTitle: "Обо мне",
    about: "LUMEN, Velóura и Zarhal — мои проекты в электронной коммерции. В них я работал над каталогами, страницами товаров, входом в аккаунт и оформлением заказов.",
    frontend: "Фронтенд",
    frontendText: "Создаю адаптивные интерфейсы на React, Next.js и TypeScript и измеряю скорость загрузки.",
    ai: "Работа с ИИ",
    aiText: "Владею инструментами ИИ на среднем уровне. Пишу промпты, анализирую код и проверяю результаты.",
    delivery: "Запуск",
    deliveryText: "Подключаю аутентификацию и базы данных, развёртываю проекты на Vercel.",
  },
};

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
    <section className={`hero wrap ${styles.hero}`} id="home" aria-labelledby="hero-title">
      <div className={styles.introMark} aria-hidden="true">
        <span className="brand-mark"><i /><i /><i /><i /></span>
      </div>
      <div className={`hero-stage ${styles.stage}`}>
        <div className={`hero-art ${styles.art}`} aria-hidden="true">
          <div className="hero-image-frame">
            <Image src="/art/prism.webp" fill loading="eager" fetchPriority="high" sizes="(max-width: 760px) 69vw, (max-width: 1000px) 62vw, 690px" alt="" />
          </div>
          <PrismLens />
        </div>
        <div className={`hero-content ${styles.content}`}>
          <p className="eyebrow">{text.role}</p>
          <h1 id="hero-title" className={styles.title}>{text.headline}</h1>
          <p className="hero-description">{text.intro}</p>
          <div className="hero-actions">
            <a href="#projects" className="button">{text.work}</a>
            <a href="#order" className="button button-secondary">{text.start}</a>
          </div>
          <div className="hero-status">
            <span className={`status-dot ${available ? "" : "status-dot-busy"}`} aria-hidden="true" />
            {t(available ? "status_open" : "status_busy")}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function About() {
  const { lang, t } = useLang();
  const text = copy[lang];
  const cards = [
    { Icon: LuBraces, title: text.frontend, description: text.frontendText },
    { Icon: LuSparkles, title: text.ai, description: text.aiText },
    { Icon: LuLayers3, title: text.delivery, description: text.deliveryText },
  ];

  return (
    <section className="wrap section-space about-section" id="about" aria-labelledby="about-title">
      <div className="about-panel surface">
        <div className="about-lead">
          <h2 className="section-heading" id="about-title">{text.aboutTitle}</h2>
          <p>{text.about}</p>
          {siteConfig.cvUrl && <a className="text-link" href={siteConfig.cvUrl} download>{t("cta_cv")}</a>}
        </div>
        <ul className="capability-list" aria-label={text.expertise}>
          {cards.map(({ Icon, title, description }) => (
            <li key={title}>
              <div className="capability-icon"><Icon aria-hidden="true" /></div>
              <div><h3>{title}</h3><p>{description}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

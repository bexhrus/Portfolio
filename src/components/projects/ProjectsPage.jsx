"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { LuArrowUpRight, LuChevronDown, LuGithub, LuImages } from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";
import { projects } from "./projectsData";

const ProjectGallery = dynamic(() => import("./ProjectGallery"), { ssr: false });

const titles = {
  uz: { eyebrow: "Portfolio", a: "Tanlangan", b: "loyihalar", details: "Loyiha tafsilotlari", device: "Mobil ko‘rinish", gallery: "Skrinshotlar", desktop: "Kompyuter", mobile: "Telefon", close: "Yopish" },
  en: { eyebrow: "Portfolio", a: "Selected", b: "projects", details: "Project details", device: "Mobile view", gallery: "Screenshots", desktop: "Desktop", mobile: "Mobile", close: "Close" },
  ru: { eyebrow: "Портфолио", a: "Избранные", b: "проекты", details: "О проекте", device: "Мобильная версия", gallery: "Снимки экрана", desktop: "Компьютер", mobile: "Телефон", close: "Закрыть" },
};

export default function ProjectsPage() {
  const { lang, t } = useLang();
  const text = titles[lang];
  const [gallery, setGallery] = useState(null);
  const [galleryOpen, setGalleryOpen] = useState(false);

  function openGallery(project, button) {
    setGallery({ project, button });
    setGalleryOpen(true);
  }

  return (
    <section id="projects" className="wrap section-space projects-section" aria-labelledby="projects-title">
      <div className="section-intro">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" />{text.eyebrow}</p>
          <h2 id="projects-title" className="section-heading">{text.a} <em>{text.b}</em></h2>
        </div>
        <p>{t("projects_subtitle")}</p>
      </div>
      <div className="project-grid">
        {projects.map((project) => {
          const key = `p${project.id}`;
          const highlights = Array.from({ length: project.id === 1 ? 4 : 3 }, (_, index) => t(`${key}_h${index + 1}`));
          return (
            <article key={project.id} className={`project-card project-${project.style}`} data-reveal>
              <a href={project.liveLink} target="_blank" rel="noreferrer" className="project-visual" aria-label={`${project.name}: ${t("view_live")}`}>
                <div className="project-media">
                  <div className="project-browser">
                    <Image src={project.desktop} alt={`${project.name} — ${t("screenshot_here")}`} fill
                      sizes="(max-width: 700px) 88vw, (max-width: 1080px) 44vw, 560px" />
                  </div>
                  {project.mobile && (
                    <div className="project-mobile">
                      <Image src={project.mobile} alt={`${project.name} — ${text.device}`} fill sizes="(max-width: 700px) 22vw, 140px" />
                    </div>
                  )}
                </div>
                <span className="project-arrow"><LuArrowUpRight aria-hidden="true" /></span>
              </a>
              <div className="project-info">
                <h3>{t(`${key}_title`)}</h3>
                <p>{t(`${key}_desc`)}</p>
                <ul className="project-tags">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                <details className="project-details">
                  <summary>{text.details}<LuChevronDown aria-hidden="true" /></summary>
                  <ul>{highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                </details>
                <div className="project-actions">
                  <button className="text-link project-source" type="button" onClick={(event) => openGallery(project, event.currentTarget)}>
                    <LuImages aria-hidden="true" />{text.gallery}
                  </button>
                  {project.gitLink && <a className="text-link project-source" href={project.gitLink} target="_blank" rel="noreferrer"><LuGithub aria-hidden="true" />GitHub<LuArrowUpRight aria-hidden="true" /></a>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {gallery && (
        <ProjectGallery
          key={gallery.project.id}
          project={gallery.project}
          text={text}
          open={galleryOpen}
          returnFocus={gallery.button}
          onClose={() => setGalleryOpen(false)}
          onClosed={() => setGallery(null)}
        />
      )}
    </section>
  );
}

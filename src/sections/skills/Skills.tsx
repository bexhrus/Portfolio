"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/i18n/useLang";
import SkillSphere from "./SkillSphere";
import { skills } from "./skillsData";
import type { SkillLanguage } from "./skillsData";
import styles from "./skills.module.css";

const copy = {
  uz: { title: "Texnik ko‘nikmalar", list: "Ko‘nikmalar ro‘yxati", more: "To‘liq ma’lumot", close: "Yopish" },
  en: { title: "Technical skills", list: "Skill list", more: "Full details", close: "Close" },
  ru: { title: "Технические навыки", list: "Список навыков", more: "Подробнее", close: "Закрыть" },
};

export default function Skills() {
  const { lang: currentLang } = useLang();
  const lang = (currentLang || "uz") as SkillLanguage;
  const text = copy[lang];
  const [selectedId, setSelectedId] = useState(skills[0].id);
  const selected = skills.find(({ id }) => id === selectedId);
  const control = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scrollList = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = scrollList.current;
    const active = list?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!list || !active) return;
    const bounds = list.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.top < bounds.top) list.scrollTop += item.top - bounds.top - 4;
    if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom + 4;
  }, [selectedId]);

  return (
    <section id="skills" className="wrap section-space" aria-labelledby="skills-title">
      <h2 className="section-heading" id="skills-title">{text.title}</h2>
      <div className={styles.layout}>
        <SkillSphere selectedId={selectedId} onSelect={setSelectedId} lang={lang} />
        <div className={styles.details}>
          <div className={styles.summary}>
            <div className={styles.current} aria-live="polite">
              <h3>{selected.name}</h3><p>{selected.summary[lang]}</p>
            </div>
            <button className="button button-secondary" type="button" ref={control} aria-haspopup="dialog" aria-controls="skill-details" onClick={() => dialog.current?.showModal()}>
              {text.more}
            </button>
          </div>
          <ul ref={scrollList} className={styles.list} aria-label={text.list}>
            {skills.map(({ id, name }) => (
              <li key={id}>
                <button type="button" aria-pressed={selectedId === id} onClick={() => setSelectedId(id)}>
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <dialog
        className={styles.dialog}
        id="skill-details"
        ref={dialog}
        aria-labelledby="skill-details-title"
        aria-describedby="skill-details-copy"
        onClose={() => control.current?.focus()}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className={styles.dialogBody}>
          <h2 id="skill-details-title">{selected.name}</h2>
          <p id="skill-details-copy">{selected.detail[lang]}</p>
          <form method="dialog"><button className="button" type="submit">{text.close}</button></form>
        </div>
      </dialog>
    </section>
  );
}

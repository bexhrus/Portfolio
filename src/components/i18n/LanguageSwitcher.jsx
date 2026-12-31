"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LuCheck, LuGlobe } from "react-icons/lu";
import { useLang } from "./useLang";
import styles from "./language-switcher.module.css";

const languages = [
  { code: "uz", name: "O‘zbekcha" },
  { code: "en", name: "English" },
  { code: "ru", name: "Русский" },
];
const labels = { uz: "Sayt tili", en: "Site language", ru: "Язык сайта" };

export default function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const buttons = useRef([]);
  const currentIndex = languages.findIndex(({ code }) => code === lang);
  const current = languages[currentIndex];

  useEffect(() => {
    if (!open) return;
    buttons.current[currentIndex]?.focus();
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open, currentIndex]);

  function closeAndFocus() {
    setOpen(false);
    trigger.current?.focus();
  }

  function handleMenuKey(event) {
    const index = buttons.current.indexOf(event.target);
    let next;
    if (event.key === "Tab" && event.shiftKey) {
      event.preventDefault();
      closeAndFocus();
      return;
    }
    switch (event.key) {
      case "Escape":
        event.preventDefault();
        closeAndFocus();
        return;
      case "ArrowDown":
        next = (index + 1) % languages.length;
        break;
      case "ArrowUp":
        next = (index + languages.length - 1) % languages.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = languages.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  return (
    <div
      className={styles.root}
      ref={root}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        className={styles.trigger}
        type="button"
        ref={trigger}
        aria-label={`${labels[lang]} · ${current.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (open) buttons.current[currentIndex]?.focus();
            else setOpen(true);
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            closeAndFocus();
          }
        }}
      >
        <LuGlobe aria-hidden="true" />
        <span>{current.code.toUpperCase()}</span>
      </button>
      {open && (
        <div id={menuId} className={styles.menu} role="menu" aria-label={labels[lang]} onKeyDown={handleMenuKey}>
          {languages.map(({ code, name }, index) => (
            <button
              key={code}
              type="button"
              role="menuitemradio"
              aria-checked={lang === code}
              className={styles.option}
              tabIndex={-1}
              ref={(element) => { buttons.current[index] = element; }}
              onClick={() => {
                setLang(code);
                closeAndFocus();
              }}
            >
              <span className={styles.code} aria-hidden="true">{code.toUpperCase()}</span>
              <span lang={code}>{name}</span>
              {lang === code && <LuCheck aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

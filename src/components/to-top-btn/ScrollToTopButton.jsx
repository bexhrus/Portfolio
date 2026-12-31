"use client";

import { useEffect, useState } from "react";
import { LuArrowUp } from "react-icons/lu";
import { useLang } from "@/components/i18n/useLang";

const labels = { uz: "Tepaga qaytish", en: "Back to top", ru: "Наверх" };

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const { lang } = useLang();

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 700);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;
  return (
    <button className="icon-button to-top" type="button" aria-label={labels[lang]}
      onClick={() => window.scrollTo({ top: 0 })}>
      <LuArrowUp aria-hidden="true" />
    </button>
  );
}

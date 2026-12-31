"use client";

import { useEffect } from "react";

export default function SiteMotion() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const hero = document.querySelector(".hero-stage");
    const art = document.querySelector(".hero-art");
    if (motion.matches) return;

    let frame = 0;
    let active = true;
    function resetTilt() {
      window.cancelAnimationFrame(frame);
      if (!(art instanceof HTMLElement)) return;
      art.style.removeProperty("--tilt-x");
      art.style.removeProperty("--tilt-y");
    }

    /** @param {PointerEvent} event */
    function tilt(event) {
      if (motion.matches || !finePointer.matches || event.pointerType === "touch") return;
      if (!(hero instanceof HTMLElement) || !(art instanceof HTMLElement)) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        art.style.setProperty("--tilt-x", `${-y * 8}deg`);
        art.style.setProperty("--tilt-y", `${x * 12}deg`);
      });
    }

    const observer = new IntersectionObserver((entries) => {
      const revealed = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      if (!revealed.length || motion.matches) return;
      revealed.forEach((element) => observer.unobserve(element));
      import("animejs/animation")
        .then(({ animate }) => {
          if (!active || motion.matches) return;
          animate(revealed, {
            opacity: { from: .75, to: 1 },
            y: { from: 13, to: 0 },
            delay: (_, index) => index * 42,
            duration: 360,
            ease: "out(3)",
          });
        }).catch(() => {});
    }, { threshold: .13 });

    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    hero?.addEventListener("pointermove", tilt);
    hero?.addEventListener("pointerleave", resetTilt);
    motion.addEventListener("change", resetTilt);
    return () => {
      active = false;
      observer.disconnect();
      hero?.removeEventListener("pointermove", tilt);
      hero?.removeEventListener("pointerleave", resetTilt);
      motion.removeEventListener("change", resetTilt);
      resetTilt();
    };
  }, []);

  return null;
}

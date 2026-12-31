"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { SphereScene } from "./sphereScene";
import type { SkillLanguage } from "./skillsData";
import styles from "./skills.module.css";

const labels = {
  uz: {
    view: "Ko‘nikmalar sferasi",
    use: "Sudrab aylantiring, belgini bosing yoki ro‘yxatdan tanlang.",
    keyboard: "Yo‘nalish tugmalari sferani aylantiradi. Enter oldindagi belgini tanlaydi.",
    fallback: "Ko‘nikmani ro‘yxatdan tanlang.",
    left: "Chapga", right: "O‘ngga", reset: "Markazga",
  },
  en: {
    view: "Skills sphere",
    use: "Drag to rotate, then pick a logo or use the list.",
    keyboard: "The arrow keys rotate the sphere. Enter picks the closest logo.",
    fallback: "Choose a skill from the list.",
    left: "Turn left", right: "Turn right", reset: "Center",
  },
  ru: {
    view: "Сфера навыков",
    use: "Вращайте сферу перетаскиванием, затем выберите логотип или пункт списка.",
    keyboard: "Клавиши со стрелками вращают сферу. Enter выбирает ближайший логотип.",
    fallback: "Выберите навык из списка.",
    left: "Влево", right: "Вправо", reset: "В центр",
  },
};

type Drag = { id: number; startX: number; startY: number; lastX: number; lastY: number; moved: boolean };

export default function SkillSphere({ selectedId, onSelect, lang }: {
  selectedId: string;
  onSelect: (id: string) => void;
  lang: SkillLanguage;
}) {
  const text = labels[lang];
  const layer = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SphereScene>(null);
  const drag = useRef<Drag>(null);
  const initialized = useRef(false);
  const [status, setStatus] = useState<"idle" | "ready" | "fallback">("idle");
  const available = status === "ready";

  useEffect(() => {
    const node = canvas.current;
    let canceled = false;
    let observer: IntersectionObserver;
    const contextLost = () => {
      scene.current?.dispose();
      scene.current = null;
      setStatus("fallback");
    };
    async function load() {
      try {
        const { createSkillSphere } = await import("./sphereScene");
        if (canceled) return;
        scene.current = createSkillSphere(node);
        setStatus(scene.current ? "ready" : "fallback");
      } catch {
        if (!canceled) setStatus("fallback");
      }
    }

    node.addEventListener("webglcontextlost", contextLost);
    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver((entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        observer.disconnect();
        load();
      });
      observer.observe(layer.current);
    } else {
      load();
    }
    return () => {
      canceled = true;
      observer?.disconnect();
      node.removeEventListener("webglcontextlost", contextLost);
      scene.current?.dispose();
      scene.current = null;
      initialized.current = false;
    };
  }, []);

  useEffect(() => {
    if (status !== "ready" || !scene.current) return;
    const animate = initialized.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene.current.select(selectedId, animate);
    initialized.current = true;
  }, [selectedId, status]);

  function beginDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (!available || event.button !== 0 || drag.current) return;
    const { pointerId: id, clientX: x, clientY: y } = event;
    event.currentTarget.setPointerCapture(id);
    drag.current = { id, startX: x, startY: y, lastX: x, lastY: y, moved: false };
  }

  function rotateDrag(event: PointerEvent<HTMLCanvasElement>) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId || !scene.current) return;
    const { clientX: x, clientY: y } = event;
    if (!state.moved && Math.hypot(x - state.startX, y - state.startY) < 5) return;
    state.moved = true;
    scene.current.turn((x - state.lastX) * .009, (y - state.lastY) * .009);
    state.lastX = x;
    state.lastY = y;
  }

  function finishDrag(event: PointerEvent<HTMLCanvasElement>) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId || !scene.current) return;
    drag.current = null;
    if (state.moved || event.type !== "pointerup") return;
    const id = scene.current.pick(event.clientX, event.clientY);
    if (id) onSelect(id);
  }

  function navigate(event: KeyboardEvent<HTMLCanvasElement>) {
    const current = scene.current;
    if (!current) return;
    switch (event.key) {
      case "ArrowLeft": current.turn(-.34, 0); break;
      case "ArrowRight": current.turn(.34, 0); break;
      case "ArrowUp": current.turn(0, -.34); break;
      case "ArrowDown": current.turn(0, .34); break;
      case "Home": current.select(selectedId, false); break;
      case "Enter": {
        const id = current.nearest();
        if (id) onSelect(id);
        break;
      }
      default: return;
    }
    event.preventDefault();
  }

  return (
    <div className={styles.sphere}>
      <div className={styles.scene} ref={layer}>
        {!available && <div className={styles.spherePlaceholder} aria-hidden="true" />}
        <canvas
          ref={canvas}
          className={styles.canvas}
          data-available={available}
          aria-label={text.view}
          aria-describedby={available ? "skill-sphere-tip skill-sphere-keyboard" : undefined}
          aria-hidden={!available || undefined}
          aria-keyshortcuts={available ? "ArrowLeft ArrowRight ArrowUp ArrowDown Enter Home" : undefined}
          role="group"
          tabIndex={available ? 0 : -1}
          onPointerDown={beginDrag}
          onPointerMove={rotateDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onLostPointerCapture={finishDrag}
          onKeyDown={navigate}
        />
      </div>
      <div className={styles.sphereControls}>
        <p id="skill-sphere-tip">{status === "fallback" ? text.fallback : text.use}</p>
        <p id="skill-sphere-keyboard" className={styles.srOnly}>{text.keyboard}</p>
        {available && <div className={styles.rotationButtons} aria-label={text.view} role="group">
          <button type="button" onClick={() => scene.current?.turn(-.4, 0)}>{text.left}</button>
          <button type="button" onClick={() => scene.current?.select(selectedId, false)}>{text.reset}</button>
          <button type="button" onClick={() => scene.current?.turn(.4, 0)}>{text.right}</button>
        </div>}
      </div>
    </div>
  );
}

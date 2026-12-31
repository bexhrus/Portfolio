"use client";

import { useEffect, useRef } from "react";
import styles from "./about.module.css";

export default function PrismLens() {
  const canvas = useRef(null);

  useEffect(() => {
    const element = canvas.current;
    const artwork = element?.parentElement?.querySelector("img");
    if (!(element instanceof HTMLCanvasElement) || !(artwork instanceof HTMLImageElement)) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const requestIdle = window.requestIdleCallback?.bind(window)
      ?? ((callback) => window.setTimeout(callback, 160));
    const cancelIdle = window.cancelIdleCallback?.bind(window)
      ?? window.clearTimeout.bind(window);
    let dispose;
    let generation = 0;
    let idle = 0;
    let imageReady = () => {};

    function refresh() {
      generation += 1;
      dispose?.();
      dispose = undefined;
      cancelIdle(idle);
      artwork.removeEventListener("load", imageReady);
      if (reduced.matches) return;

      const current = generation;
      imageReady = () => {
        idle = requestIdle(async () => {
          try {
            const { attachPrism } = await import("./prism-refraction");
            if (current === generation) dispose = attachPrism(element, artwork);
          } catch {
            element.removeAttribute("data-refracting");
          }
        }, { timeout: 1500 });
      };

      if (artwork.complete && artwork.naturalWidth) imageReady();
      else artwork.addEventListener("load", imageReady, { once: true });
    }

    refresh();
    reduced.addEventListener("change", refresh);
    return () => {
      generation += 1;
      cancelIdle(idle);
      artwork.removeEventListener("load", imageReady);
      reduced.removeEventListener("change", refresh);
      dispose?.();
    };
  }, []);

  return <canvas ref={canvas} className={styles.lens} aria-hidden="true" />;
}

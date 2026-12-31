"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowDownRight, LuArrowRight, LuCheck, LuCircleCheck, LuCopy, LuExternalLink, LuInfo, LuSend, LuStar } from "react-icons/lu";
import { api } from "@/components/order-ui/api";
import { useOrderCopy } from "@/components/order-ui/copy";
import { Field, Notice } from "@/components/order-ui/Fields";
import ui from "@/components/order-ui/ui.module.css";
import styles from "./services.module.css";

const TIERS_DATA = [
  {
    id: "basic",
    nameKey: "tier_basic_name",
    badgeKey: "tier_basic_badge",
    tech: "HTML5, CSS3, JavaScript",
    priceRange: "2$ ~ 5$",
    popular: false,
    tasks: [
      {
        id: "b1",
        textKey: "b1_task",
        discount: 0.2,
        link: "https://t.me/justfrompeace",
      },
      {
        id: "b2",
        textKey: "b2_task",
        discount: 0.2,
        link: "https://instagram.com/gv_behruz",
      },
      {
        id: "b3",
        textKey: "b3_task",
        discount: 0.5,
        link: "https://t.me/justfrompeace",
      },
    ],
  },
  {
    id: "standard",
    nameKey: "tier_standard_name",
    badgeKey: "tier_standard_badge",
    tech: "React, Vite, CSS / Tailwind",
    priceRange: "5$ ~ 9$",
    popular: true,
    tasks: [
      {
        id: "s1",
        textKey: "s1_task",
        discount: 0.4,
        link: "https://t.me/justfrompeace",
      },
      { id: "s2", textKey: "s2_task", discount: 0.3, link: null },
      {
        id: "s3",
        textKey: "s3_task",
        discount: 0.5,
        link: "https://t.me/gvbehruz",
      },
    ],
  },
  {
    id: "premium",
    nameKey: "tier_premium_name",
    badgeKey: "tier_premium_badge",
    tech: "Next.js, TypeScript, Tailwind CSS",
    priceRange: "10$ ~ 20$",
    popular: false,
    tasks: [
      { id: "p1", textKey: "p1_task", discount: 0.7, link: null },
      {
        id: "p2",
        textKey: "p2_task",
        discount: 1.0,
        link: "https://t.me/justfrompeace",
      },
      {
        id: "p3",
        textKey: "p3_task",
        discount: 2.0,
        link: "https://t.me/gvbehruz",
      },
    ],
  },
];

const loginUrl = `/login?next=${encodeURIComponent("/#order")}`;
const recentTrackingKey = "my_order_tracking_code";

export default function Services() {
  const { c, t } = useOrderCopy();
  const [tier, setTier] = useState(TIERS_DATA[1]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [phase, setPhase] = useState("start");
  const [account, setAccount] = useState(null);
  const [reviewCandidate, setReviewCandidate] = useState(null);
  const [rating, setRating] = useState(0);
  const [reviewError, setReviewError] = useState("");
  const [reviewSent, setReviewSent] = useState(false);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [tracking, setTracking] = useState("");
  const [copied, setCopied] = useState(false);
  const reviewCheck = useRef(null);
  const reviewAttempt = useRef(0);
  const phaseHeading = useRef(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { setTracking(localStorage.getItem(recentTrackingKey) || ""); } catch {}
    });
    return () => {
      cancelAnimationFrame(frame);
      reviewCheck.current?.abort();
      reviewCheck.current = null;
    };
  }, []);

  useEffect(() => {
    if (phase !== "start") phaseHeading.current?.focus({ preventScroll: true });
  }, [phase]);

  const allTasks = completedTasks.length === tier.tasks.length;
  const dollarDiscount = tier.tasks.filter(({ id }) => completedTasks.includes(id)).reduce((sum, task) => sum + task.discount, 0);
  const discount = allTasks ? "50% MAX" : dollarDiscount ? `-${dollarDiscount.toFixed(2)}$` : "0$";

  function selectTier(next) {
    if (next.id === tier.id) return;
    setTier(next);
    setCompletedTasks([]);
  }

  function toggleTask(id) {
    setCompletedTasks((current) => current.includes(id) ? current.filter((taskId) => taskId !== id) : [...current, id]);
  }

  function continueToForm() {
    const activeCheck = reviewCheck.current;
    reviewCheck.current = null;
    activeCheck?.abort();
    setPhase("form");
  }

  async function startOrder() {
    if (reviewCheck.current) return;
    reviewAttempt.current += 1;
    setOrderError("");
    setReviewError("");
    setReviewSent(false);
    setRating(0);
    setReviewCandidate(null);
    setPhase("looking");
    const controller = new AbortController();
    reviewCheck.current = controller;
    const timer = setTimeout(() => controller.abort(), 3500);
    const [history, identity] = await Promise.allSettled([
      api("orders", { signal: controller.signal }),
      api("auth", { signal: controller.signal }),
    ]);
    clearTimeout(timer);
    if (reviewCheck.current !== controller) return;
    reviewCheck.current = null;
    if (identity.status === "fulfilled") setAccount(identity.value.user);
    const candidate = history.status === "fulfilled" ? history.value.reviewCandidate : null;
    setReviewCandidate(candidate);
    setPhase(candidate ? "review" : "form");
  }

  async function submitReview(event) {
    event.preventDefault();
    if (reviewSaving || !reviewCandidate || !rating) return;
    const comment = new FormData(event.currentTarget).get("comment");
    const attempt = reviewAttempt.current;
    setReviewSaving(true);
    setReviewError("");
    try {
      await api("reviews", { method: "POST", body: { orderId: reviewCandidate.id, rating, comment } });
      if (reviewAttempt.current === attempt) {
        setReviewSent(true);
        setPhase((current) => current === "review" ? "form" : current);
      }
      window.dispatchEvent(new Event("portfolio:reviews-changed"));
    } catch (error) {
      if (reviewAttempt.current === attempt) setReviewError(error.message || "error");
    } finally {
      setReviewSaving(false);
    }
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (orderSaving) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setOrderSaving(true);
    setOrderError("");
    try {
      const result = await api("orders", { method: "POST", body: { ...fields, tier: t(tier.nameKey), tech: tier.tech, discount } });
      setTracking(result.tracking_code);
      setCopied(false);
      setCompletedTasks([]);
      try { localStorage.setItem(recentTrackingKey, result.tracking_code); } catch {}
      setPhase("success");
    } catch (error) {
      setOrderError(error.message || "error");
    } finally {
      setOrderSaving(false);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(tracking);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="wrap">
      <header className={styles.heading}>
        <p className="eyebrow">{t("services_badge")}</p>
        <h2 className="section-heading">{t("services_title")}</h2>
        <p>{t("services_subtitle")}</p>
      </header>

      <div className={styles.tiers}>
        {TIERS_DATA.map((option) => {
          const selected = tier.id === option.id;
          return (
            <button key={option.id} type="button" className={`${styles.tier} surface`} aria-pressed={selected} onClick={() => selectTier(option)}>
              <span className={styles.tierMeta}>
                {t(option.popular ? "popular_badge" : option.badgeKey)}
                {selected ? <LuCheck aria-hidden /> : <LuArrowDownRight aria-hidden />}
              </span>
              <span className={styles.tierName}>{t(option.nameKey)}</span>
              <span className={styles.tierTech}>{option.tech}</span>
              <span className={styles.price}>{option.priceRange} <small>{t("per_project")}</small></span>
              <span className={styles.tierAction}>{t(selected ? "tier_selected" : "tier_select")}</span>
            </button>
          );
        })}
      </div>

      <section id="order" className={`${styles.workspace} surface`} aria-labelledby="order-heading">
        <details className={styles.discounts}>
          <summary>
            <span>{t("task_section_title")}</span>
            <strong aria-live="polite">{discount}</strong>
          </summary>
          <p>{t("task_selected_tier")} <strong>{t(tier.nameKey)}</strong>. {t("task_desc")}</p>
          <ul className={styles.tasks}>
            {tier.tasks.map((task) => (
              <li key={task.id}>
                <label>
                  <input type="checkbox" checked={completedTasks.includes(task.id)} onChange={() => toggleTask(task.id)} />
                  <span>{t(task.textKey)}</span>
                  <strong>−{task.discount}$</strong>
                </label>
                {task.link ? <a href={task.link} target="_blank" rel="noreferrer">{t("link_text")}<LuExternalLink aria-hidden /></a> : <small>{t("screenshot_text")}</small>}
              </li>
            ))}
          </ul>
          <p className={styles.pricingNotice}><LuInfo aria-hidden />{t("pricing_notice")}</p>
        </details>

        <div className={styles.orderMain}>
          <header>
            <h3 id="order-heading" ref={phaseHeading} tabIndex={-1}>
              {phase === "success" ? c.orderSaved : phase === "review" ? c.leaveReview : t("form_title")}
            </h3>
            {phase !== "success" && phase !== "review" && <p>{t("form_subtitle")}</p>}
          </header>

          {phase === "start" && (
            <div className={styles.orderActions}>
              <button type="button" className="button" onClick={startOrder}>{c.startOrder}<LuArrowRight aria-hidden /></button>
              {tracking && <Link href="/account" className={ui.textLink}>{c.orderHistory}</Link>}
            </div>
          )}
          {phase === "start" && tracking && <p className={styles.recentCode}>{c.lastTracking} <code>#{tracking}</code></p>}

          {phase === "looking" && (
            <div className={ui.stack}>
              <p className={ui.muted} role="status">{c.reviewLoading}</p>
              <button type="button" className="button button-secondary" onClick={continueToForm}>{c.skip}</button>
            </div>
          )}

          {phase === "review" && (
            <form className={ui.stack} onSubmit={submitReview}>
              <p className={styles.reviewContext}><code>#{reviewCandidate.tracking_code}</code> · {reviewCandidate.tier}</p>
              <p className={ui.muted}>{c.reviewQuestion}</p>
              <fieldset className={styles.rating}>
                <legend>{c.rating}</legend>
                <div className={styles.stars}>
                  {[1, 2, 3, 4, 5].map((score) => (
                    <label key={score} data-filled={rating >= score || undefined}>
                      <input type="radio" name="rating" value={score} checked={rating === score} onChange={() => setRating(score)} required />
                      <span className={ui.srOnly}>{score} {c.stars}</span>
                      <LuStar aria-hidden />
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label={c.reviewComment} name="comment" multiline rows={3} maxLength={1000} />
              <Notice>{reviewError && (c[reviewError] || reviewError)}</Notice>
              <div className={styles.orderActions}>
                <button type="submit" className="button" disabled={reviewSaving}>{reviewSaving ? c.saving : c.sendReview}</button>
                <button type="button" className="button button-secondary" onClick={continueToForm}>{c.skip}</button>
              </div>
            </form>
          )}

          {phase === "form" && (
            <form className={ui.stack} onSubmit={submitOrder}>
              <Notice tone="success">{reviewSent ? c.reviewSaved : null}</Notice>
              {!account && <Link href={loginUrl} prefetch={false} className={ui.textLink}>{c.signin}<LuArrowRight aria-hidden /></Link>}
              <div className={ui.fieldGrid}>
                <Field label={t("form_name")} name="name" autoComplete="name" placeholder={t("form_name_ph")} defaultValue={account?.name || ""} maxLength={120} required />
                <Field label={t("form_phone")} name="phone" type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" defaultValue={account?.phone || ""} maxLength={32} required />
                <Field label={t("form_email")} name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={account?.email || ""} maxLength={254} required />
                <Field label={t("form_tg")} name="telegram" placeholder="@username" maxLength={64} />
              </div>
              <Field label={t("form_comment")} name="comment" multiline rows={3} maxLength={2000} placeholder={t("form_comment_ph")} />
              <Notice>{orderError && (c[orderError] || orderError)}</Notice>
              <button className="button" type="submit" disabled={orderSaving}>{t(orderSaving ? "form_sending" : "form_submit")}<LuSend aria-hidden /></button>
            </form>
          )}

          {phase === "success" && (
            <div className={styles.success}>
              <LuCircleCheck aria-hidden className={styles.successIcon} />
              <p>{c.codeHint}</p>
              <div className={styles.tracking}>
                <code>#{tracking}</code>
                <button className="button button-secondary" type="button" onClick={copyCode} aria-live="polite"><LuCopy aria-hidden />{copied ? t("copied") : c.copy}</button>
              </div>
              <div className={styles.orderActions}>
                <button className="button" type="button" onClick={startOrder}>{c.nextOrder}<LuArrowRight aria-hidden /></button>
                <a href="https://t.me/gvbehruz" target="_blank" rel="noreferrer" className={ui.textLink}>{c.telegramContact}<LuExternalLink aria-hidden /></a>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

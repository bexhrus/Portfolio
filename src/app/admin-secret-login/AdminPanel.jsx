"use client";

import { useEffect, useState } from "react";
import { LuArrowRight, LuClipboardList, LuEye, LuEyeOff, LuLogOut, LuMessageSquare, LuRefreshCw, LuStar, LuTrash2 } from "react-icons/lu";
import { api } from "@/components/order-ui/api";
import { orderStatuses, useOrderCopy } from "@/components/order-ui/copy";
import { AccountCard, Field, Notice, PasswordField } from "@/components/order-ui/Fields";
import ui from "@/components/order-ui/ui.module.css";
import styles from "./admin.module.css";

const blankRecords = { orders: [], reviews: [] };

export default function AdminPanel() {
  const { c, lang, t } = useOrderCopy();
  const [authenticated, setAuthenticated] = useState(null);
  const [data, setData] = useState(blankRecords);
  const [pane, setPane] = useState("orders");
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadRevision, setLoadRevision] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const formatter = new Intl.DateTimeFormat(lang, { dateStyle: "medium" });

  useEffect(() => {
    const controller = new AbortController();
    api("admin/login", { signal: controller.signal }).then(({ authenticated: session }) => {
      if (!controller.signal.aborted) setAuthenticated(session);
    }).catch((cause) => {
      if (!controller.signal.aborted) {
        setAuthenticated(false);
        setError(cause.message || "error");
      }
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    const controller = new AbortController();
    Promise.all([
      api("admin/orders", { signal: controller.signal }),
      api("admin/reviews", { signal: controller.signal }),
      api("status", { signal: controller.signal }),
    ]).then(([orders, reviews, status]) => {
      if (!controller.signal.aborted) {
        setData({ orders: orders.orders, reviews: reviews.reviews });
        setAvailability(status.isOpenForWork);
      }
    }).catch((cause) => {
      if (controller.signal.aborted) return;
      if ([401, 403].includes(cause.status)) setAuthenticated(false);
      setError(cause.message || "error");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [authenticated, loadRevision]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3700);
    return () => clearTimeout(timer);
  }, [toast]);

  function refresh() {
    setLoading(true);
    setError("");
    setLoadRevision(loadRevision + 1);
  }

  function handleError(cause) {
    if ([401, 403].includes(cause.status)) {
      setAuthenticated(false);
      setData(blankRecords);
      setAvailability(null);
    }
    setError(cause.message || "error");
  }

  async function login(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy("login");
    setError("");
    try {
      await api("admin/login", { method: "POST", body });
      setLoading(true);
      setAuthenticated(true);
    } catch (cause) {
      setError(cause.message || "error");
    } finally {
      setBusy("");
    }
  }

  async function logout() {
    setBusy("logout");
    setError("");
    try {
      await api("admin/login", { method: "DELETE" });
      setAuthenticated(false);
      setData(blankRecords);
      setAvailability(null);
      setToast("");
      setQuery("");
      setFilter("");
      setPane("orders");
    } catch (cause) {
      handleError(cause);
    } finally {
      setBusy("");
    }
  }

  async function updateAvailability() {
    const next = !availability;
    setBusy("availability");
    setError("");
    try {
      await api("status", { method: "POST", body: { isOpenForWork: next } });
      setAvailability(next);
      setToast("saved");
    } catch (cause) {
      handleError(cause);
    } finally {
      setBusy("");
    }
  }

  async function mutate(kind, id, values, method = "PATCH") {
    if (busy || loading) return;
    setBusy(String(id));
    setError("");
    setConfirmation(null);
    try {
      await api(`admin/${kind}`, { method, body: { id, ...values } });
      setData((current) => ({
        ...current,
        [kind]: method === "DELETE"
          ? current[kind].filter((record) => record.id !== id)
          : current[kind].map((record) => record.id === id ? { ...record, ...values } : record),
      }));
      setToast("saved");
      if (kind === "reviews") window.dispatchEvent(new Event("portfolio:reviews-changed"));
    } catch (cause) {
      handleError(cause);
    } finally {
      setBusy("");
    }
  }

  function selectPane(next) {
    setConfirmation(null);
    setPane(next);
  }

  const search = query.trim().toLocaleLowerCase(lang);
  const orders = data.orders.filter((order) =>
    (!filter || order.status === filter) &&
    [order.tracking_code, order.name, order.email].some((value) => `${value || ""}`.toLocaleLowerCase(lang).includes(search)),
  );

  if (authenticated === null) {
    return <section className={`${ui.page} wrap`}><p className={ui.muted} role="status">{c.loading}</p></section>;
  }

  if (!authenticated) {
    return (
      <AccountCard title={c.adminSignin} description={c.adminHelp}>
        <form className={ui.stack} onSubmit={login}>
          <Field label={c.email} name="email" type="email" autoComplete="username" maxLength={254} required />
          <PasswordField label={c.password} c={c} />
          <Notice>{error && (c[error] || error)}</Notice>
          <button className="button" type="submit" disabled={Boolean(busy)}>{busy ? c.loading : c.signin}<LuArrowRight aria-hidden /></button>
        </form>
      </AccountCard>
    );
  }

  return (
    <section className={`${ui.page} wrap`}>
      <header className={ui.pageTop}>
        <div>
          <h1 className={ui.pageTitle}>{c.admin}</h1>
          <p className={ui.muted}>{c.adminHelp}</p>
        </div>
        <div className={ui.actions}>
          <button className="button button-secondary" type="button" onClick={refresh} disabled={loading || Boolean(busy)}><LuRefreshCw aria-hidden />{c.refresh}</button>
          <button className="button button-secondary" type="button" onClick={logout} disabled={Boolean(busy)}><LuLogOut aria-hidden />{c.signout}</button>
        </div>
      </header>
      <div className={styles.dashboard}>
        <aside className={`${styles.sidebar} surface`}>
          <nav className={styles.panes} aria-label={c.admin}>
            <button type="button" onClick={() => selectPane("orders")} aria-pressed={pane === "orders"}><LuClipboardList aria-hidden /><span>{c.orders}</span><strong>{data.orders.length}</strong></button>
            <button type="button" onClick={() => selectPane("reviews")} aria-pressed={pane === "reviews"}><LuMessageSquare aria-hidden /><span>{c.reviews}</span><strong>{data.reviews.length}</strong></button>
          </nav>
          <div className={styles.availability}>
            <h2>{c.availability}</h2>
            {typeof availability === "boolean" && <>
              <p className={ui.muted}>{t(availability ? "status_open" : "status_busy")}</p>
              <button className="button button-secondary" type="button" onClick={updateAvailability} disabled={loading || Boolean(busy)}>{c[availability ? "setBusy" : "setOpen"]}</button>
            </>}
          </div>
        </aside>
        <div className={styles.content}>
          <Notice>{error && (c[error] || error)}</Notice>
          <Notice tone="success">{toast && c[toast]}</Notice>
          {loading && <p className={ui.muted} role="status">{c.loading}</p>}
          <div className={styles.pane} key={pane}>
            <h2 className={ui.listHeading}>{c[pane]}</h2>
            {pane === "orders" ? (
              <>
                <div className={styles.filters}>
                  <input className={ui.input} aria-label={c.search} placeholder={c.search} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
                  <select className={ui.input} aria-label={c.status} value={filter} onChange={(event) => setFilter(event.target.value)}>
                    <option value="">{c.allStatuses}</option>
                    {orderStatuses.map((status) => <option value={status} key={status}>{c[status]}</option>)}
                  </select>
                </div>
                <ul className={ui.records}>
                  {orders.map((order) => (
                    <li className={`${ui.record} surface`} key={order.id}>
                      <div className={styles.recordLayout}>
                        <div>
                          <div className={ui.recordTop}>
                            <code>#{order.tracking_code}</code>
                            <span className={ui.status} data-status={order.status}>{c[order.status] || order.status}</span>
                            {order.created_at && <time dateTime={order.created_at}>{formatter.format(new Date(order.created_at))}</time>}
                          </div>
                          <h3>{order.name}</h3>
                          <p>{[order.phone, order.email, order.telegram].filter(Boolean).join(" · ")}</p>
                          <p>{[order.tier, order.tech, order.discount && `${c.discount} ${order.discount}`].filter(Boolean).join(" · ")}</p>
                          {order.comment && <p className={styles.customerComment}>{order.comment}</p>}
                        </div>
                        <label className={ui.field}>
                          <span>{c.status}</span>
                          <select className={ui.input} value={order.status} disabled={loading || Boolean(busy)} onChange={(event) => {
                            const status = event.target.value;
                            if (status === "rejected") setConfirmation({ kind: "orders", id: order.id });
                            else mutate("orders", order.id, { status });
                          }}>
                            {orderStatuses.map((status) => <option value={status} key={status}>{c[status]}</option>)}
                          </select>
                        </label>
                      </div>
                      {confirmation?.kind === "orders" && confirmation.id === order.id && (
                        <div className={styles.confirmation} role="group" aria-label={c.rejectPrompt}>
                          <p>{c.rejectPrompt}</p>
                          <button type="button" className={`button button-secondary ${styles.danger}`} onClick={() => mutate("orders", order.id, { status: "rejected" })}>{c.confirm}</button>
                          <button type="button" className="button button-secondary" onClick={() => setConfirmation(null)}>{c.cancel}</button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {!loading && !orders.length && <p className={`${ui.empty} surface`}>{c.noResults}</p>}
              </>
            ) : (
              <>
                <ul className={ui.records}>
                  {data.reviews.map((review) => (
                    <li className={`${ui.record} surface`} key={review.id}>
                      <div className={styles.recordLayout}>
                        <div>
                          <div className={ui.recordTop}>
                            <span className={styles.reviewRating}><LuStar aria-hidden />{review.rating}/5</span>
                            <span className={ui.status} data-status={review.hidden ? "pending" : "completed"}>{review.hidden ? c.hidden : c.visible}</span>
                            {review.created_at && <time dateTime={review.created_at}>{formatter.format(new Date(review.created_at))}</time>}
                          </div>
                          <h3>{review.name}</h3>
                          {review.comment && <p className={styles.customerComment}>{review.comment}</p>}
                        </div>
                        <div className={ui.actions}>
                          <button type="button" className="button button-secondary" onClick={() => mutate("reviews", review.id, { hidden: !review.hidden })} disabled={loading || Boolean(busy)}>
                            {review.hidden ? <LuEye aria-hidden /> : <LuEyeOff aria-hidden />}{review.hidden ? c.unhide : c.hide}
                          </button>
                          <button type="button" className={`button button-secondary ${styles.danger}`} onClick={() => setConfirmation({ kind: "reviews", id: review.id })} disabled={loading || Boolean(busy)}><LuTrash2 aria-hidden />{c.remove}</button>
                        </div>
                      </div>
                      {confirmation?.kind === "reviews" && confirmation.id === review.id && (
                        <div className={styles.confirmation} role="group" aria-label={c.removePrompt}>
                          <p>{c.removePrompt}</p>
                          <button type="button" className={`button button-secondary ${styles.danger}`} onClick={() => mutate("reviews", review.id, {}, "DELETE")}>{c.confirm}</button>
                          <button type="button" className="button button-secondary" onClick={() => setConfirmation(null)}>{c.cancel}</button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {!loading && !data.reviews.length && <p className={`${ui.empty} surface`}>{c.noResults}</p>}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

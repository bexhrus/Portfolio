"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LuArrowRight, LuLogOut } from "react-icons/lu";
import { api } from "./api";
import { useOrderCopy } from "./copy";
import { Notice } from "./Fields";
import styles from "./ui.module.css";

export default function AccountDashboard() {
  const { c, lang } = useOrderCopy();
  const [account, setAccount] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const formatter = new Intl.DateTimeFormat(lang, { dateStyle: "medium" });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const { user } = await api("auth", { signal });
        if (!signal.aborted) setAccount(user);
        if (user) {
          const { orders: history } = await api("orders", { signal });
          if (!signal.aborted) setOrders(history);
        }
      } catch (cause) {
        if (!signal.aborted) setError(cause.message || "error");
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [attempt]);

  async function signout() {
    setError("");
    setSigningOut(true);
    try {
      await api("auth", { method: "DELETE" });
      setAccount(null);
      setOrders([]);
    } catch (cause) {
      setError(cause.message || "error");
    } finally {
      setSigningOut(false);
    }
  }

  function retry() {
    setLoading(true);
    setError("");
    setAttempt(attempt + 1);
  }

  return (
    <section className={`${styles.page} wrap`}>
      <header className={styles.pageTop}>
        <div>
          <h1 className={styles.pageTitle}>{c.account}</h1>
          {account && <p className={styles.muted}>{account.name || account.phone || account.email}</p>}
        </div>
        {account && <div className={styles.actions}>
          <Link className="button" href="/#order">{c.nextOrder}<LuArrowRight aria-hidden /></Link>
          {account.isAdmin && <Link href="/admin-secret-login" className="button button-secondary">{c.admin}</Link>}
          <button className="button button-secondary" type="button" onClick={signout} disabled={signingOut}><LuLogOut aria-hidden />{c.signout}</button>
        </div>}
      </header>
      {loading && <p className={styles.muted} role="status">{c.loading}</p>}
      <Notice>{error && (c[error] || error)}</Notice>
      {error && !loading && <button className="button button-secondary" type="button" onClick={retry}>{c.retry}</button>}
      {!account && !loading && !error && (
        <div className={`${styles.actions} ${styles.empty} surface`}>
          <Link className="button" href="/login">{c.signin}<LuArrowRight aria-hidden /></Link>
          <Link className="button button-secondary" href="/register">{c.signup}</Link>
        </div>
      )}
      {account && !loading && !error && (
        <section aria-labelledby="history-heading">
          <h2 id="history-heading" className={styles.listHeading}>{c.orderHistory}</h2>
          {orders.length ? (
            <ul className={styles.records}>
              {orders.map((order) => (
                <li className={`${styles.record} surface`} key={order.id}>
                  <div className={styles.recordTop}>
                    <code>#{order.tracking_code}</code>
                    <span className={styles.status} data-status={order.status}>{c[order.status] || order.status}</span>
                    {order.created_at && <time dateTime={order.created_at}>{formatter.format(new Date(order.created_at))}</time>}
                  </div>
                  <h3>{order.tier}</h3>
                </li>
              ))}
            </ul>
          ) : <p className={`${styles.empty} surface`}>{c.noOrders}</p>}
        </section>
      )}
    </section>
  );
}

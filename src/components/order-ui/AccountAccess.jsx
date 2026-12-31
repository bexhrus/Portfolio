"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LuArrowLeft, LuArrowRight, LuCircleCheck, LuExternalLink } from "react-icons/lu";
import { api, accessLink, safeDestination } from "./api";
import { useOrderCopy } from "./copy";
import { AccountCard, Field, internationalPhone, Notice, PasswordField, PhoneField } from "./Fields";
import styles from "./ui.module.css";

const stepPollDelay = 1800;

export default function AccountAccess({ mode }) {
  const { c, t } = useOrderCopy();
  const router = useRouter();
  const search = useSearchParams();
  const isSignIn = mode === "login";
  const isRecovery = mode === "forgot-password";
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState("");
  const [challenge, setChallenge] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const destination = safeDestination(search.get("next"));
  const title = isSignIn ? c.signin : isRecovery ? c.recovery : c.signup;
  const description = isSignIn ? c.signInHelp : isRecovery ? c.recoveryHelp : c.signUpHelp;

  useEffect(() => {
    if (step !== 1 || !challenge || expired) return;
    const controller = new AbortController();
    let timer;
    async function poll() {
      try {
        const result = await api(`auth?challenge=${encodeURIComponent(challenge.challenge)}`, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (result.verified) {
          setError(null);
          setStep(2);
          return;
        }
        if (Date.parse(result.expiresAt) <= Date.now()) {
          setExpired(true);
          return;
        }
        setError(null);
      } catch (cause) {
        if (controller.signal.aborted) return;
        if ([400, 404, 410].includes(cause.status)) {
          setExpired(true);
          return;
        }
        setError("error");
      }
      timer = setTimeout(poll, stepPollDelay);
    }
    poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [challenge, expired, step]);

  function returnToPhone() {
    setStep(0);
    setChallenge(null);
    setExpired(false);
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    if (step === 2 && form.password !== form.confirmPassword) {
      setError("passwordMismatch");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (isSignIn) {
        await api("auth", { method: "POST", body: { action: "signin", phone: internationalPhone(form.phone), password: form.password } });
        router.replace(destination);
      } else if (step === 0) {
        const result = await api("auth", {
          method: "POST",
          body: { action: "start", phone: internationalPhone(form.phone), ...(isRecovery && { purpose: "reset" }) },
        });
        setPhone(String(form.phone));
        setChallenge(result);
        setStep(1);
      } else {
        await api("auth", { method: "POST", body: { ...form, action: isRecovery ? "reset" : "signup", challenge: challenge.challenge } });
        router.replace(destination);
      }
    } catch (cause) {
      if (step === 2 && cause.status === 403) {
        setStep(1);
        setExpired(true);
      } else {
        setError(cause.message || "error");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountCard
      title={title} description={description}
      backLink={<Link href="/" className={styles.textLink}><LuArrowLeft aria-hidden />{t("home")}</Link>}
    >
      {!isSignIn && (
        <ol className={styles.steps}>
          {[c.phone, c.verify, isRecovery ? c.password : c.identity].map((label, index) => (
            <li key={index} aria-current={step === index ? "step" : undefined} data-complete={step > index || undefined}>
              <span aria-hidden="true">{step > index ? <LuCircleCheck /> : index + 1}</span>
              {label}
            </li>
          ))}
        </ol>
      )}
      {step === 1 ? (
        <div className={styles.stack}>
          {expired ? <Notice>{c.expired}</Notice> : (
            <>
              <p className={styles.muted}>{c.telegramHelp}</p>
              <a className="button" href={challenge.telegramUrl} target="_blank" rel="noreferrer">
                {c.telegram}<LuExternalLink aria-hidden />
              </a>
              <p className={styles.muted} role="status">{c.waiting}</p>
              <Notice>{error && (c[error] || error)}</Notice>
            </>
          )}
          <button className="button button-secondary" type="button" onClick={returnToPhone}><LuArrowLeft aria-hidden />{c.back}</button>
        </div>
      ) : (
        <form className={styles.stack} onSubmit={handleSubmit} key={step}>
          {step === 0 && <PhoneField label={c.phone} defaultValue={phone} />}
          {step === 2 && <Notice tone="success">{c.verified}</Notice>}
          {step === 2 && !isRecovery && (
            <div className={styles.fieldGrid}>
              <Field label={c.firstName} name="firstName" autoComplete="given-name" maxLength={60} required />
              <Field label={c.lastName} name="lastName" autoComplete="family-name" maxLength={60} required />
            </div>
          )}
          {(isSignIn || step === 2) && <PasswordField label={isRecovery ? c.newPassword : c.password} c={c} newPassword={!isSignIn} hint={isSignIn ? undefined : c.passwordHint} />}
          {step === 2 && <PasswordField label={c.confirmPassword} name="confirmPassword" c={c} newPassword />}
          {isSignIn && <Link href={accessLink("/forgot-password", destination)} className={styles.textLink}>{c.forgot}</Link>}
          <Notice>{error && (c[error] || error)}</Notice>
          <button className="button" type="submit" disabled={busy}>
            {busy ? c.saving : isSignIn ? c.signin : step === 2 ? title : c.next}<LuArrowRight aria-hidden />
          </button>
          {step === 2 && <button className="button button-secondary" type="button" onClick={returnToPhone} disabled={busy}><LuArrowLeft aria-hidden />{c.back}</button>}
        </form>
      )}
      <p className={styles.authSwitch}>
        {isSignIn ? c.noAccount : isRecovery ? null : c.hasAccount}{" "}
        <Link href={accessLink(isSignIn ? "/register" : "/login", destination)} className={styles.textLink}>
          {isSignIn ? c.signup : c.signin}
        </Link>
      </p>
    </AccountCard>
  );
}

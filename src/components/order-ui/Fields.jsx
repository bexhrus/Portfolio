"use client";

import { useId, useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";
import styles from "./ui.module.css";

/**
 * @typedef {Pick<import("react").InputHTMLAttributes<HTMLInputElement>, "autoComplete" | "defaultValue" | "maxLength" | "minLength" | "name" | "placeholder" | "required" | "type"> & {rows?: number}} InputProps
 * @typedef {InputProps & {id: string, className: string, "aria-describedby"?: string}} ControlProps
 * @param {InputProps & {label: string, hint?: string, multiline?: boolean, children?: (props: ControlProps) => import("react").ReactNode}} props
 */
export function Field({ label, hint, multiline, children, ...props }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const Control = multiline ? "textarea" : "input";
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children ? (
        <div className={styles.fieldControl}>
          {children({ id, className: styles.input, "aria-describedby": hintId, ...props })}
        </div>
      ) : (
        <Control id={id} className={styles.input} aria-describedby={hintId} {...props} />
      )}
      {hint && <small id={hintId} className={styles.muted}>{hint}</small>}
    </div>
  );
}

export function PhoneField({ label, defaultValue }) {
  return (
    <Field label={label} name="phone" type="tel" autoComplete="tel-national" maxLength={22} placeholder="90 123 45 67" defaultValue={defaultValue} required>
      {({ className, ...props }) => (
        <>
          <span aria-hidden="true" className={styles.phonePrefix}>+998</span>
          <input className={`${className} ${styles.phoneInput}`} {...props} />
        </>
      )}
    </Field>
  );
}

export function internationalPhone(value) {
  const digits = String(value).replace(/\D/g, "");
  return `+${digits.length === 12 && digits.startsWith("998") ? digits : `998${digits}`}`;
}

export function PasswordField({ label, name = "password", c, newPassword = false, hint = undefined }) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      label={label} hint={hint} name={name} type={visible ? "text" : "password"} required
      autoComplete={newPassword ? "new-password" : "current-password"}
      minLength={newPassword ? 8 : undefined} maxLength={72}
    >
      {({ className, ...props }) => (
        <>
          <input className={`${className} ${styles.passwordInput}`} {...props} />
          <button type="button" className={styles.eyeButton} onClick={() => setVisible(!visible)} aria-label={visible ? c.hidePassword : c.showPassword} aria-pressed={visible}>
            {visible ? <LuEyeOff aria-hidden /> : <LuEye aria-hidden />}
          </button>
        </>
      )}
    </Field>
  );
}

export function Notice({ children, tone = "error" }) {
  if (!children) return null;
  return <p className={styles.notice} data-tone={tone} role={tone === "error" ? "alert" : "status"}>{children}</p>;
}

export function AccountCard({ children, title, description, backLink = null }) {
  return (
    <section className={`${styles.accountLayout} wrap`}>
      {backLink}
      <div className={`${styles.accountCard} surface`}>
        <header className={styles.accountHeader}>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </div>
    </section>
  );
}

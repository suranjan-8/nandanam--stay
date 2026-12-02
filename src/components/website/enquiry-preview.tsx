"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import styles from "./open-door.module.css";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

export function EnquiryPreview() {
  const name = useRef<HTMLInputElement>(null);
  const email = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [complete, setComplete] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!name.current?.value.trim()) next.name = "Enter a sample name.";
    if (!email.current?.value.trim()) next.email = "Enter a sample email address.";
    else if (email.current.validity.typeMismatch) next.email = "Use an email address in the format name@example.com.";
    if (!message.current?.value.trim()) next.message = "Enter a sample message.";

    setErrors(next);
    setComplete(false);
    if (next.name || next.email || next.message) {
      (next.name ? name.current : next.email ? email.current : message.current)?.focus();
      return;
    }
    event.currentTarget.reset();
    setComplete(true);
  }

  function changed(field: Field) {
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
    if (complete) setComplete(false);
  }

  return (
    <form className={styles.form} aria-describedby="enquiry-purpose" onSubmit={submit} autoComplete="off" noValidate>
      <p className={styles.formNote} id="enquiry-purpose">Demo only. Use sample details. Nothing is sent or saved.</p>
      <div className={styles.formFields}>
        <div className={styles.field}>
          <label htmlFor="enquiry-name">Your name</label>
          <input id="enquiry-name" ref={name} type="text" placeholder="Your name" maxLength={80} required
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "enquiry-name-error" : undefined} onChange={() => changed("name")} />
          {errors.name && <p id="enquiry-name-error">{errors.name}</p>}
        </div>
        <div className={styles.field}>
          <label htmlFor="enquiry-email">Email address</label>
          <input id="enquiry-email" ref={email} type="email" placeholder="Email address" maxLength={254} required
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "enquiry-email-error" : undefined} onChange={() => changed("email")} />
          {errors.email && <p id="enquiry-email-error">{errors.email}</p>}
        </div>
        <div className={`${styles.field} ${styles.message}`}>
          <label htmlFor="enquiry-message">Your message</label>
          <textarea id="enquiry-message" ref={message} placeholder="Your message" maxLength={1500} rows={3} required
            aria-invalid={!!errors.message} aria-describedby={errors.message ? "enquiry-message-error" : undefined} onChange={() => changed("message")} />
          {errors.message && <p id="enquiry-message-error">{errors.message}</p>}
        </div>
      </div>
      <div className={styles.formActions}>
        <button type="submit" className={styles.action}>Send Enquiry <ArrowUpRight size={16} aria-hidden="true" /></button>
      </div>
      <p role="status" className={styles.formStatus}>{complete ? "Demo complete. No enquiry was sent." : ""}</p>
    </form>
  );
}

"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { StayWordmark } from "@/components/shared/stay-wordmark";
import { Button } from "@/components/ui/button";
import styles from "./cinematic-hero.module.css";

const navigationLinks = [
  { label: "The Nandanam Journey", href: "/journey" },
  { label: "Rooms", href: "/rooms" },
  { label: "Amenities", href: "/amenities" },
  { label: "Experiences", href: "/experiences" },
  { label: "Explore Palakkad", href: "/explore" },
  { label: "Gallery", href: "/gallery" },
  { label: "Information", href: "/information" },
  { label: "Contact", href: "/contact" },
];

export function StayNavigation({ appearance = "home", onHome }: { appearance?: "home" | "residence" | "rooms" | "amenities" | "experiences" | "explore" | "gallery" | "information" | "contact"; onHome?: () => void }) {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const interior = appearance !== "home";
  const current = interior ? `/${appearance}` : undefined;
  const label = interior ? "Book Your Stay" : "Book a Stay";

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }
    const compact = window.matchMedia("(max-width: 1180px)");
    const reset = () => setOpen(false);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    compact.addEventListener("change", reset);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      compact.removeEventListener("change", reset);
    };
  }, [open]);

  return (
    <header
      className={`page-container ${styles.header} ${interior ? styles.residenceHeader : ""} ${appearance === "experiences" || appearance === "explore" ? styles.experiencesHeader : ""} ${appearance === "gallery" ? styles.galleryHeader : ""} ${appearance === "information" ? styles.handbookHeader : ""} ${appearance === "contact" ? styles.contactHeader : ""}`}
      ref={header}
      role="banner"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        trigger.current?.focus();
      }}
    >
      <StayWordmark className={styles.wordmark} onClick={() => { onHome?.(); setOpen(false); }} />
      <button type="button" className={styles.menuToggle} ref={trigger} aria-controls="stay-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>
      <nav id="stay-navigation" aria-label="Main navigation" className={styles.nav} data-open={open}>
        {navigationLinks.map(({ label, href }) => (
          <Link key={href} className={styles.navLink} href={href} prefetch={false} aria-current={href === current ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>
        ))}
        <Link className={styles.mobileBook} href="/booking" onClick={() => setOpen(false)}>{label} <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </nav>
      <Button asChild variant="outline" className={styles.headerBook}><Link href="/booking">{label} <ArrowUpRight size={15} aria-hidden="true" /></Link></Button>
    </header>
  );
}

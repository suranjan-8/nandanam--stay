"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { useEffect, useRef } from "react";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { StayWordmark } from "@/components/shared/stay-wordmark";
import styles from "./booking-invitation.module.css";

const groups = [
  { title: "Discover", links: [["The Nandanam Journey", "/journey"], ["Rooms", "/rooms"], ["Gallery", "/gallery"]] },
  { title: "Explore", links: [["Amenities", "/amenities"], ["Experiences", "/experiences"], ["Explore Palakkad", "/explore"], ["The Residence", "/residence"]] },
  { title: "Connect", links: [["Contact", "/contact"], ["Information & Policies", "/information#policies"], ["Location", "/information#location"]] },
] as const;

export function StayFooter({ year }: { year: number }) {
  const brand = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!brand.current) return;
    const item = brand.current;
    const motion = gsap.matchMedia(item);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(item, { y: 10, opacity: 0.7 }, {
        y: 0, opacity: 1, duration: 0.6, ease: "power2.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: item, start: "top 96%", once: true },
      });
    });
    return () => motion.revert();
  }, []);

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerTop}>
          <div ref={brand} className={styles.brand}>
            <StayWordmark className={styles.wordmark} />
            <p>Where heritage meets tranquillity.</p>
          </div>
          <nav className={styles.footerNav} aria-label="Footer navigation">
            {groups.map(({ title, links }) => (
              <div key={title} className={styles.footerGroup}>
                <h2>{title}</h2>
                <ul>
                  {links.map(([label, href]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className={styles.footerBottom}>
          <div>
            <p>© {year} Nandanam Stay. All rights reserved.</p>
            <p className={styles.disclosure}>Demonstration website. <Link href="/information#privacy">Privacy</Link></p>
          </div>
          <a href="#top" className={styles.backToTop} onClick={(event) => {
            const target = document.getElementById("top");
            if (!target) return;
            event.preventDefault();
            target.focus({ preventScroll: true });
            window.scrollTo({ top: 0, behavior: allowsMotion() ? "smooth" : "instant" });
          }}>Back to top <ArrowUp aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}

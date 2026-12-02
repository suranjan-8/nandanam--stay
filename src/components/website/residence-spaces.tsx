"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { spaces } from "./spatial-spaces";
import styles from "./residence.module.css";

const sequence = ["entrance", "living", "dining", "kitchen", "library"].map((id) => spaces.find((space) => space.id === id)!);

export function ResidenceSpaces() {
  const [index, setIndex] = useState(0);
  const current = sequence[index];
  const photo = current.photos?.[0];
  const layer = useRef<HTMLDivElement>(null);
  const position = useRef<{ x: number; y: number; id: number } | null>(null);
  const previous = useRef(index);

  useLayoutEffect(() => {
    const changed = previous.current !== index;
    previous.current = index;
    if (!changed || !layer.current || !allowsMotion()) return;
    const tween = gsap.fromTo(layer.current, { opacity: 0.38 }, { opacity: 1, duration: 0.48, ease: "power2.out", clearProps: "opacity" });
    return () => { tween.revert(); };
  }, [index]);

  function move(amount: number) {
    setIndex((old) => (old + amount + sequence.length) % sequence.length);
  }

  function keys(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") move(event.key === "ArrowLeft" ? -1 : 1);
    else if (event.key === "Home" || event.key === "End") setIndex(event.key === "Home" ? 0 : sequence.length - 1);
    else return;
    event.preventDefault();
  }

  function swipe(event: PointerEvent<HTMLDivElement>) {
    const start = position.current;
    if (start?.id !== event.pointerId) return;
    position.current = null;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) >= 43 && Math.abs(x) > 1.3 * Math.abs(y)) move(x < 0 ? 1 : -1);
  }

  return (
    <section id="residence-spaces" tabIndex={-1} className={styles.spacesSection} aria-labelledby="residence-spaces-title">
      <div className={styles.sectionRule}><h2 id="residence-spaces-title">The Spaces</h2><span aria-hidden="true" /><p>Spaces to rest and gather</p></div>
      <div
        className={styles.spacesPanel}
        role="group"
        tabIndex={0}
        aria-label="Space photographs. Use the arrow keys to browse."
        onKeyDown={keys}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" || !event.isPrimary || (event.target instanceof Element && event.target.closest("button"))) return;
          position.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
        }}
        onPointerUp={swipe}
        onPointerCancel={() => { position.current = null; }}
      >
        <div className={styles.spaceMedia} ref={layer} data-has-photo={Boolean(photo)}>
          {photo ? (
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 760px) 92vw, 90vw" draggable={false} />
          ) : <p>Demonstration preview<br /><span>Property photograph pending</span></p>}
        </div>
        <div className={styles.spaceCopy}>
          <CurtainText key={current.id} as="h3" lines={[current.title]} trigger="entrance" duration={0.65} />
          <p>{current.description}</p>
        </div>
        <div className={styles.spaceControls}>
          <button type="button" onClick={() => move(-1)} aria-label="Previous space"><ArrowLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next space"><ArrowRight aria-hidden="true" /></button>
          <span aria-hidden="true">{index + 1} / {sequence.length}</span>
        </div>
        <span className="sr-only" role="status">{current.title}. Space {index + 1} of {sequence.length}.{photo ? "" : " Property photograph pending."}</span>
      </div>
    </section>
  );
}

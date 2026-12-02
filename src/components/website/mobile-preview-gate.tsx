"use client";

import Image from "next/image";
import styles from "./mobile-preview-gate.module.css";

export function MobilePreviewGate() {
  return (
    <div className={styles.gate}>
      <Image
        src="/images/mobile-preview-gate.webp.png"
        alt="Nandanam Stay — Please open it on a laptop"
        fill
        priority
        sizes="100vw"
        className={styles.image}
      />
    </div>
  );
}
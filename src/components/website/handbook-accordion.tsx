"use client";

import Link from "next/link";
import { Minus, Plus, ArrowUpRight } from "lucide-react";
import { useId } from "react";
import type { HandbookQuestion } from "@/data/property/handbook";
import styles from "./guest-handbook.module.css";

export function HandbookAccordion({ entry, expanded, onToggle }: {
  entry: HandbookQuestion;
  expanded: boolean;
  onToggle: () => void;
}) {
  const id = useId();

  return (
    <div className={styles.accordion} data-open={expanded}>
      <h3>
        <button type="button" id={entry.id} aria-controls={id} aria-expanded={expanded} onClick={onToggle}>
          <span>{entry.question}</span>
          <span className={styles.expandIcon} aria-hidden="true"><Plus /><Minus /></span>
        </button>
      </h3>
      <div id={id} className={styles.answer} aria-hidden={!expanded} inert={!expanded}>
        <div className={styles.answerInner}>
          <div className={styles.answerCopy}>
            <p>{entry.answer}</p>
            {entry.link && <Link href={entry.link.href}>{entry.link.label} <ArrowUpRight size={14} aria-hidden="true" /></Link>}
          </div>
        </div>
      </div>
    </div>
  );
}

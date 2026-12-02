"use client";

import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { handbookChapters, handbookSelection, searchHandbook } from "@/data/property/handbook";
import { HandbookAccordion } from "./handbook-accordion";
import styles from "./guest-handbook.module.css";

const locationEvent = "handbook-location-change";

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  window.addEventListener(locationEvent, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
    window.removeEventListener(locationEvent, callback);
  };
}

function readHash() {
  return window.location.hash.slice(1);
}

export function GuestHandbook({ illustration }: { illustration: ReactNode }) {
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const { chapter, question } = handbookSelection(hash);
  const position = handbookChapters.indexOf(chapter);
  const previous = handbookChapters[position - 1];
  const next = handbookChapters[position + 1];

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [accordion, setAccordion] = useState<{ location: string; id: string | null }>();
  const expanded = accordion?.location === hash ? accordion.id : question?.id ?? (position === 0 ? chapter.questions[0].id : null);
  const activeQuery = query.trim();
  const results = activeQuery ? searchHandbook(activeQuery) : [];
  const input = useRef<HTMLInputElement>(null);
  const searchList = useRef<HTMLDivElement>(null);
  const chapterContent = useRef<HTMLElement>(null);
  const focusPending = useRef<string | null>(null);

  const navigate = useCallback((fragment: string, focus?: string) => {
    if (fragment !== readHash()) {
      focusPending.current = focus ?? null;
      window.history.pushState(null, "", `#${fragment}`);
      window.dispatchEvent(new Event(locationEvent));
    } else if (focus) {
      document.getElementById(focus)?.focus();
    }
    setAccordion(undefined);
  }, []);

  function follow(event: MouseEvent<HTMLAnchorElement>, fragment: string, focus?: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(fragment, focus);
  }

  function openResult(fragment: string, questionId: string) {
    navigate(fragment, questionId);
    setSearching(false);
    setQuery("");
  }

  function clearSearch() {
    setQuery("");
    setSearching(true);
    input.current?.focus();
  }

  useLayoutEffect(() => {
    function followFooter(event: globalThis.MouseEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('footer a[href^="/information#"]') : null;
      if (!link) return;
      const fragment = link.hash.slice(1);
      const { question: linkedQuestion } = handbookSelection(fragment);
      event.preventDefault();
      navigate(fragment, linkedQuestion?.id ?? "handbook-chapter");
    }
    document.addEventListener("click", followFooter, true);
    return () => document.removeEventListener("click", followFooter, true);
  }, [navigate]);

  useLayoutEffect(() => {
    const root = chapterContent.current?.closest("[data-handbook]");
    if (!root) return;
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-residence-elevation] path"), {
        strokeDashoffset: 1, duration: 0.74, stagger: 0.025, ease: "power2.out", clearProps: "strokeDashoffset",
      });
      gsap.from(root.querySelectorAll("[data-handbook-divider] span"), {
        scaleX: 0, duration: 0.65, ease: "power2.out", clearProps: "transform",
      });
    });
    media.add("(min-width: 1051px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.to(root.querySelector("[data-handbook-photo]"), {
        yPercent: 2.7, ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const target = focusPending.current;
    if (!target) return;
    focusPending.current = null;
    document.getElementById(target)?.focus();
  }, [hash]);

  useLayoutEffect(() => {
    const root = chapterContent.current;
    if (!root || !allowsMotion()) return;
    const context = gsap.context(() => {
      gsap.from(root.querySelectorAll("[data-chapter-row]"), {
        y: 8, opacity: 0.72, ease: "power2.out", duration: 0.26, stagger: 0.033, clearProps: "transform,opacity",
      });
      gsap.from(root.querySelector("[data-chapter-number]"), {
        yPercent: 105, duration: 0.4, ease: "power3.out", clearProps: "transform",
      });
    }, root);
    return () => context.revert();
  }, [chapter.slug]);

  useLayoutEffect(() => {
    const list = searchList.current;
    if (!list || !searching || !activeQuery || !allowsMotion()) return;
    const movement = gsap.from(list, { y: 5, opacity: 0.8, duration: 0.19, ease: "power2.out", clearProps: "transform,opacity" });
    return () => { movement.revert(); };
  }, [searching, activeQuery]);

  return (
    <>
      <div className={styles.introduction}>
        <p className={styles.eyebrow}>Guest handbook</p>
        <CurtainText as="h1" id="handbook-title" className={styles.title} lines={["Good to Know."]} trigger="entrance" />
        <p className={styles.lede}>Everything you need to know before your stay at Nandanam Stay.</p>
        <div className={styles.illustration}>{illustration}</div>
        <div className={styles.searchArea} role="search" aria-label="Search the guest handbook" onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setSearching(false);
        }} onKeyDown={(event) => {
          if (event.key !== "Escape" || !searching) return;
          input.current?.focus();
          setSearching(false);
        }}>
          <label className="sr-only" htmlFor="handbook-search">Search information</label>
          <div className={styles.searchInput}>
            <Search size={19} aria-hidden="true" />
            <input ref={input} id="handbook-search" type="search" placeholder="Search information"
              aria-controls={searching && activeQuery ? "handbook-search-results" : undefined} value={query}
              onChange={(event) => { setQuery(event.target.value); setSearching(true); }}
              onFocus={() => setSearching(true)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || !searching || !results[0]) return;
                const { chapter, question: match } = results[0];
                openResult(`${chapter.slug}--${match.id}`, match.id);
              }} />
            {query && <button type="button" aria-label="Clear search" onClick={clearSearch}><X size={18} aria-hidden="true" /></button>}
          </div>
          <p className="sr-only" role="status">{searching && activeQuery ? `${results.length} search results` : ""}</p>
          {searching && activeQuery && (
            <div id="handbook-search-results" className={styles.searchResults} ref={searchList}>
              {results.length ? (
                <ul aria-label="Search results">
                  {results.map(({ chapter, question: match }) => (
                    <li key={match.id}>
                      <a href={`#${chapter.slug}--${match.id}`} onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                        event.preventDefault();
                        openResult(`${chapter.slug}--${match.id}`, match.id);
                      }}>
                        <span>{match.question}</span><small>{chapter.title}</small>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : <p>No answers found. Try a term like “arrival”, “refund” or “rooms”.</p>}
            </div>
          )}
        </div>
      </div>

      <div className={styles.divider} data-handbook-divider="" aria-hidden="true"><span /><svg viewBox="0 0 30 14"><path d="M15 12C7 12 3 9 2 5c6 0 10 2 13 7Zm0 0C23 12 27 9 28 5c-6 0-10 2-13 7Zm0-2C11 7 11 4 15 1c4 3 4 6 0 9Z" /></svg><span /></div>

      <div className={styles.reading}>
        <nav className={styles.chapters} aria-label="Handbook chapters">
          <ol>
            {handbookChapters.map((item) => (
              <li key={item.slug}>
                <a href={`#${item.slug}`} aria-current={item === chapter ? "location" : undefined} onClick={(event) => follow(event, item.slug)}>
                  <span>{item.id}</span>{item.title}
                </a>
              </li>
            ))}
          </ol>
          <label className={styles.compactChapters}>
            <span className="sr-only">Choose a chapter</span>
            <select value={chapter.slug} onChange={(event) => navigate(event.target.value)}>
              {handbookChapters.map((item) => <option key={item.slug} value={item.slug}>{item.id} — {item.title}</option>)}
            </select>
          </label>
        </nav>
        <section className={styles.chapter} id={chapter.slug} aria-labelledby="handbook-chapter" ref={chapterContent}>
          <div className={styles.chapterHeading}>
            <span className={styles.chapterNumber} aria-hidden="true"><span data-chapter-number="">{chapter.id}</span></span>
            <div><h2 id="handbook-chapter" tabIndex={-1}>{chapter.title}</h2><p>{chapter.description}</p></div>
          </div>
          <div className={styles.questions}>
            {chapter.questions.map((entry) => (
              <div key={entry.id} data-chapter-row="">
                <HandbookAccordion entry={entry} expanded={entry.id === expanded}
                  onToggle={() => setAccordion({ location: hash, id: expanded === entry.id ? null : entry.id })} />
              </div>
            ))}
          </div>
          <nav className={styles.pagination} aria-label="Previous and next chapter">
            {previous ? (
              <a href={`#${previous.slug}`} onClick={(event) => follow(event, previous.slug, "handbook-chapter")}>
                <ArrowLeft size={17} aria-hidden="true" /><span><small>Previous</small>{previous.title}</span>
              </a>
            ) : <a href="#top"><ArrowLeft size={17} aria-hidden="true" /><span><small>Previous</small>Introduction</span></a>}
            {next && (
              <a href={`#${next.slug}`} onClick={(event) => follow(event, next.slug, "handbook-chapter")}>
                <span><small>Next</small>{next.title}</span><ArrowRight size={17} aria-hidden="true" />
              </a>
            )}
          </nav>
        </section>
      </div>
    </>
  );
}

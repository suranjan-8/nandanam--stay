"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import type { Destination } from "@/data/property/palakkad-destinations";
import { expeditionPlaces } from "@/data/property/palakkad-journey";
import { DestinationAtlas } from "./destination-atlas";
import { DestinationArchive, HorizontalExpedition } from "./palakkad-expedition";
import styles from "./explore-palakkad.module.css";

const storageKey = "nandanam-palakkad-itinerary-v1";
const localChange = "nandanam-itinerary-saved";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(localChange, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(localChange, callback);
  };
}

function savedSnapshot() {
  try { return localStorage.getItem(storageKey) ?? ""; } catch { return ""; }
}

function savedStops(value: string) {
  try {
    const ids: unknown = JSON.parse(value);
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids)].filter((id): id is string => expeditionPlaces.some((place) => place.id === id));
  } catch { return []; }
}

export function PalakkadJourney() {
  const [request, setRequest] = useState<{ place: Destination; version: number } | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const persisted = savedStops(useSyncExternalStore(subscribe, savedSnapshot, () => ""));

  function choose(place: Destination) {
    setRequest((current) => ({ place, version: (current?.version ?? 0) + 1 }));
  }

  function add(place: Destination) {
    if (draft.includes(place.id)) {
      setNotice(`${place.name} is already in your itinerary.`);
      return;
    }
    setDraft((current) => current.includes(place.id) ? current : [...current, place.id]);
    setNotice(`Added ${place.name} to your itinerary.`);
  }

  function move(index: number, offset: number) {
    const next = [...draft];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    setDraft(next);
    setNotice(`Moved ${expeditionPlaces.find(({ id }) => id === next[index + offset])?.name} to stop ${index + offset + 1}.`);
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      window.dispatchEvent(new Event(localChange));
      setNotice("Itinerary saved on this device.");
    } catch {
      setNotice("This browser could not save the itinerary.");
    }
  }

  return (
    <>
      <DestinationAtlas request={request} add={add} draft={draft} />
      <HorizontalExpedition choose={choose} />
      <DestinationArchive choose={choose} add={add} draft={draft} />
      <section className={`${styles.container} ${styles.itinerary}`} id="itinerary" aria-labelledby="itinerary-title">
        <div>
          <p className={styles.label}>A plan of your own</p>
          <CurtainText id="itinerary-title" className={styles.heading} lines={["Your itinerary"]} />
          <p>Save the places you want to visit, in the order you choose, on this device.</p>
        </div>
        <div>
          {draft.length ? <ol className={styles.itineraryStops}>
            {draft.map((id, index) => {
              const item = expeditionPlaces.find((place) => place.id === id)!;
              return <li key={id}>
                <span>{String(index + 1).padStart(2, "0")}</span><strong>{item.name}</strong>
                <div>
                  <button type="button" aria-label={`Move ${item.name} earlier`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={17} aria-hidden="true" /></button>
                  <button type="button" aria-label={`Move ${item.name} later`} disabled={index === draft.length - 1} onClick={() => move(index, 1)}><ArrowDown size={17} aria-hidden="true" /></button>
                  <button type="button" aria-label={`Remove ${item.name}`} onClick={() => { setDraft(draft.filter((stop) => stop !== id)); setNotice(`Removed ${item.name}.`); }}><X size={18} aria-hidden="true" /></button>
                </div>
              </li>;
            })}
          </ol> : <p className={styles.emptyItinerary}>Add a place from the atlas or archive to begin.</p>}
          <div className={styles.itineraryActions}>
            <button type="button" onClick={save} disabled={!draft.length && !persisted.length}>Save itinerary</button>
            {!!persisted.length && <button type="button" onClick={() => { setDraft(persisted); setNotice("Saved itinerary reopened."); }}>Reopen saved itinerary</button>}
          </div>
        </div>
        <p className={styles.itineraryStatus} role="status">{notice}</p>
      </section>
    </>
  );
}

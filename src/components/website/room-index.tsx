"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { accommodationRooms, roomFloor } from "@/data/property/accommodation";
import styles from "./rooms.module.css";

const floors = Object.entries(roomFloor).map(([floor, label]) => ({
  label,
  rooms: accommodationRooms.filter((room) => room.floor === floor),
}));
const count = accommodationRooms.length;

export function RoomIndex() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState<Set<string>>(() => new Set());
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const room = accommodationRooms[active];
  const move = (offset: number) => setActive((index) => (index + offset + count) % count);

  function navigateKeys(event: KeyboardEvent<HTMLElement>, index: number, focusRoom: boolean) {
    const next = {
      ArrowLeft: (index + count - 1) % count,
      ArrowUp: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      ArrowDown: (index + 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    if (focusRoom) buttons.current[next]?.focus();
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.pointerType === "mouse" || !(event.target instanceof Element) || event.target.closest("button,a")) return;
    gesture.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) move(dx < 0 ? 1 : -1);
  }

  return (
    <section id="room-index" className={styles.index} tabIndex={-1} aria-labelledby="room-index-title">
      <div className={styles.indexIntro}>
        <p className={styles.label}>Explore the Rooms</p>
        <CurtainText id="room-index-title" className={styles.sectionTitle} lines={["The Room Index"]} />
        <p>Discover the five bedrooms and where they are in the residence.</p>
      </div>
      <div className={styles.roomList} role="group" aria-label="Select a room">
        {floors.map(({ label, rooms }) => (
          <div key={label} className={styles.floorGroup} role="group" aria-label={label}>
            <p className={styles.label} aria-hidden="true">{label}</p>
            <div className={styles.floorRooms}>
              {rooms.map((entry) => {
                const index = accommodationRooms.indexOf(entry);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    ref={(element) => { buttons.current[index] = element; }}
                    aria-label={entry.name}
                    aria-pressed={index === active}
                    onClick={() => setActive(index)}
                    onKeyDown={(event) => navigateKeys(event, index, true)}
                  >
                    <span className={styles.roomNumber} aria-hidden="true">{entry.number}</span>
                    <span className={styles.roomLabel}>{entry.name}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className={styles.preview} role="group" aria-label="Room preview" onPointerDown={startSwipe} onPointerUp={endSwipe} onPointerCancel={() => { gesture.current = null; }} onKeyDown={(event) => navigateKeys(event, active, false)}>
        {accommodationRooms.map(({ id, photographs: [photo] }, index) => (
          <div key={id} className={styles.previewPhoto} data-current={active === index} data-ready={ready.has(id)} aria-hidden={active !== index}>
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 760px) 94vw, 62vw"
              draggable={false}
              onLoad={() => setReady((loaded) => loaded.has(id) ? loaded : new Set(loaded).add(id))}
            />
          </div>
        ))}
        <div className={styles.previewScrim} aria-hidden="true" />
        {room.photographs[0].illustrative && <p className={styles.photoNote}>Illustrative room imagery</p>}
        <div className={styles.previewBody}>
          <div>
            <CurtainText key={room.id} as="h3" lines={[room.name]} trigger="entrance" duration={0.58} />
            <p>{roomFloor[room.floor]}</p>
            <Link href={`/rooms/${room.slug}`} className={styles.detailsLink} aria-label={`View Room Details for ${room.name}`}>
              View Room Details <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.previewControls}>
            <button type="button" aria-label="Previous room" onClick={() => move(-1)}><ArrowLeft aria-hidden="true" /></button>
            <button type="button" aria-label="Next room" onClick={() => move(1)}><ArrowRight aria-hidden="true" /></button>
            <span aria-hidden="true">{active + 1} / {count}</span>
          </div>
        </div>
        <p className="sr-only" role="status">{room.name}, {roomFloor[room.floor]}. Room {active + 1} of {count}.</p>
      </div>
    </section>
  );
}

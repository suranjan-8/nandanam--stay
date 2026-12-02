import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BedDouble, House, UsersRound } from "lucide-react";
import { CurtainText } from "@/components/motion/curtain-text";
import { RoomIndex } from "@/components/website/room-index";
import { RoomsMotion } from "@/components/website/rooms-motion";
import { StayFooter } from "@/components/website/stay-footer";
import { StayNavigation } from "@/components/website/stay-navigation";
import { accommodationBookingHref, accommodationLabels, accommodationRooms, roomArrivalPhoto } from "@/data/property/accommodation";
import styles from "@/components/website/rooms.module.css";

export const metadata: Metadata = {
  title: "Rooms & Accommodation | Nandanam Stay",
  description: "Explore five bedrooms across two floors, or stay in the entire Nandanam residence in Palakkad.",
};

const stayOptions = [
  { mode: "rooms", icon: BedDouble, copy: "Stay in an individual bedroom within the residence." },
  { mode: "residence", icon: House, copy: "Book all five bedrooms together for your family or group." },
] as const;

export default function Page() {
  return (
    <div id="top" tabIndex={-1}>
      <StayNavigation appearance="rooms" />
      <RoomsMotion>
        <div className={styles.container}>
          <section className={styles.arrival} aria-labelledby="rooms-title">
            <div className={styles.arrivalCopy}>
              <p className={styles.label}>Rooms &amp; Accommodation</p>
              <CurtainText as="h1" id="rooms-title" className={styles.title} lines={["Stay your way."]} trigger="entrance" />
              <p>Five bedrooms across two floors, or the entire residence for a more private and complete stay.</p>
              <div className={styles.arrivalActions}>
                <a href="#room-index" data-rooms-jump="" className={styles.action}>Individual Rooms</a>
                <a href="#entire-residence" data-rooms-jump="" className={styles.outline}>Entire Residence <ArrowUpRight aria-hidden="true" /></a>
              </div>
            </div>
            <figure className={styles.arrivalPhoto} data-rooms-arrival="">
              <div className={styles.photoMotion} data-rooms-parallax="">
                <Image src={roomArrivalPhoto.src} alt={roomArrivalPhoto.alt} fill sizes="(max-width: 760px) 94vw, 57vw" preload />
              </div>
              {roomArrivalPhoto.illustrative && <figcaption className={styles.photoNote}>Illustrative room imagery</figcaption>}
            </figure>
          </section>

          <ul className={styles.overview} aria-label="Accommodation overview">
            <li><BedDouble aria-hidden="true" /><span><strong>{String(accommodationRooms.length).padStart(2, "0")}</strong> Bedrooms</span></li>
            <li><House aria-hidden="true" /><span><strong>{String(new Set(accommodationRooms.map(({ floor }) => floor)).size).padStart(2, "0")}</strong> Floors</span></li>
            <li><UsersRound aria-hidden="true" /><span>Flexible Stays<small>Rooms or entire residence</small></span></li>
          </ul>

          <RoomIndex />

          <section id="entire-residence" className={styles.entire} tabIndex={-1} aria-labelledby="entire-residence-title">
            <figure className={styles.entirePhoto} data-rooms-exterior="">
              <div className={styles.photoMotion} data-rooms-parallax="">
                <Image src="/images/property/spatial-explorer/exterior.webp" alt="Nandanam Stay’s tiled roof, front verandah and forecourt" fill sizes="(max-width: 760px) 94vw, 56vw" />
              </div>
            </figure>
            <div className={styles.entireCopy}>
              <p className={styles.label}>The Entire Residence</p>
              <CurtainText id="entire-residence-title" className={styles.sectionTitle} lines={["A home, entirely yours."]} />
              <p>Book all five bedrooms and experience Nandanam Stay as a private residence for your family or group.</p>
              <Link href="/residence" className={styles.action}>Explore Entire Residence <ArrowUpRight aria-hidden="true" /></Link>
            </div>
          </section>

          <section className={styles.choose} aria-labelledby="choose-stay-title">
            <CurtainText id="choose-stay-title" className={styles.chooseTitle} lines={["Choose Your Stay"]} />
            {stayOptions.map(({ mode, icon: Icon, copy }) => (
              <Link key={mode} href={accommodationBookingHref(mode)} className={styles.stayOption}>
                <Icon aria-hidden="true" />
                <span><strong>{accommodationLabels[mode]}</strong><small>{copy}</small></span>
                <ArrowUpRight className={styles.optionArrow} aria-hidden="true" />
              </Link>
            ))}
          </section>
        </div>
      </RoomsMotion>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}

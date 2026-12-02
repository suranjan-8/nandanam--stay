import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Accessibility, ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, ChevronRight, Coffee,
  DoorOpen, Droplets, Info, Laptop, Layers, ScanLine, Snowflake, UsersRound, Wifi,
} from "lucide-react";
import { CurtainText } from "@/components/motion/curtain-text";
import { RoomBooking } from "@/components/website/room-booking";
import { RoomDetailGallery } from "@/components/website/room-detail-gallery";
import { StayFooter } from "@/components/website/stay-footer";
import { StayNavigation } from "@/components/website/stay-navigation";
import { accommodationRooms, roomFloor, type AccommodationRoom } from "@/data/property/accommodation";
import type { GalleryPhoto } from "@/data/property/gallery";
import styles from "@/components/website/room-detail.module.css";

type Props = { params: Promise<{ slug: string }> };
const roomIndex = "/rooms#room-index";
export const dynamicParams = false;

export function generateStaticParams() {
  return accommodationRooms.map(({ slug }) => ({ slug }));
}

async function getRoom(params: Props["params"]) {
  const { slug } = await params;
  const room = accommodationRooms.find((entry) => entry.slug === slug);
  if (!room) notFound();
  return room;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getRoom(params);
  return { title: `${room.name} | Nandanam Stay`, description: room.description };
}

function photographsFor(room: AccommodationRoom): GalleryPhoto[] {
  const photos = room.photographs.map((photo, index): GalleryPhoto => ({
    id: `${room.slug}-${index}`,
    src: photo.src,
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
    title: index === 0 ? "Room overview" : `Room photograph ${index + 1}`,
    category: "Rooms",
    source: photo.illustrative ? "illustrative" : "property",
  }));
  const first = photos[0];
  if (photos.length > 1 || first.source === "property") return photos;
  return [
    first,
    { ...first, id: `${first.id}-interior`, title: "Interior crop", alt: "Detail crop of the illustrative bedroom interior", crop: { scale: 1.75, origin: "51% 68%" } },
    { ...first, id: `${first.id}-detail`, title: "Detail crop", alt: "Close crop of the illustrative bedroom", crop: { scale: 2.1, origin: "85% 41%" } },
    { ...first, id: `${first.id}-another-detail`, title: "Furnishing crop", alt: "Another detail crop of the illustrative bedroom", crop: { scale: 2.35, origin: "64% 82%" } },
  ];
}

const amenityIcons = {
  "wi-fi": Wifi,
  "air conditioning": Snowflake,
  wardrobe: DoorOpen,
  workspace: Laptop,
  "bathroom facilities": Bath,
  "towels and essentials": Bath,
  "drinking water": Droplets,
  "tea and coffee facilities": Coffee,
} as const;

function RoomInformation({ room }: { room: AccommodationRoom }) {
  const facts = [
    { label: "Floor", value: roomFloor[room.floor], icon: Layers },
    { label: "Bed configuration", value: room.bedConfiguration, icon: BedDouble },
    { label: "Guest capacity", value: room.occupancy, icon: UsersRound },
    { label: "Bathroom", value: room.bathroom, icon: Bath },
    { label: "Accessibility", value: room.accessibility, icon: Accessibility },
  ];
  return (
    <div className={styles.information}>
      <section aria-labelledby="room-information-title">
        <p className={styles.label}>The Room</p>
        <CurtainText id="room-information-title" className={styles.sectionTitle} lines={["Your own quiet space."]} />
        <p>{room.description} Room names are temporary while the owner confirms the final names.</p>
        <dl className={styles.facts}>
          {facts.map(({ label, value, icon: Icon }) => value !== null && (
            <div key={label}>
              <Icon size={21} aria-hidden="true" />
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.amenities} aria-labelledby="room-amenities-title">
        <h2 id="room-amenities-title">Room amenities</h2>
        {room.amenities === null ? <p>Room-specific amenities await confirmation.</p>
          : room.amenities.length ? (
            <ul>
              {room.amenities.map((amenity) => {
                const key = amenity.toLowerCase() as keyof typeof amenityIcons;
                const Icon = Object.hasOwn(amenityIcons, key) ? amenityIcons[key] : Info;
                return <li key={amenity}><Icon aria-hidden="true" size={20} />{amenity}</li>;
              })}
            </ul>
          ) : <p>No room-specific amenities are listed.</p>}
      </section>
    </div>
  );
}

export default async function Page({ params }: Props) {
  const room = await getRoom(params);
  const count = accommodationRooms.length;
  const index = accommodationRooms.indexOf(room);
  const previous = accommodationRooms[(index + count - 1) % count];
  const next = accommodationRooms[(index + 1) % count];

  return (
    <div id="top" tabIndex={-1}>
      <StayNavigation appearance="rooms" />
      <main id="main" className={styles.page} tabIndex={-1}>
        <div className={styles.container}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <ol>
              <li><Link href={roomIndex}>Rooms &amp; Accommodation</Link><ChevronRight size={13} aria-hidden="true" /></li>
              <li aria-current="page">{room.name}</li>
            </ol>
          </nav>

          <RoomDetailGallery key={room.id} photos={photographsFor(room)} mask={`${room.slug}-photo-mask`}>
            <div className={styles.intro}>
              <p className={styles.label}>{room.number} / {roomFloor[room.floor]}</p>
              <CurtainText as="h1" id="room-title" lines={[room.name]} className={styles.title} trigger="entrance" />
              <p className={styles.lede}>{room.description}</p>
            </div>
            <div className={styles.topControls}>
              <nav className={styles.roomPager} aria-label="Browse rooms">
                <Link href={`/rooms/${previous.slug}`} aria-label={`Previous room, ${previous.name}`}><ArrowLeft size={18} aria-hidden="true" /></Link>
                <span>{room.number} / {String(count).padStart(2, "0")}</span>
                <Link href={`/rooms/${next.slug}`} aria-label={`Next room, ${next.name}`}><ArrowRight size={18} aria-hidden="true" /></Link>
              </nav>
              <a href="#room-tour" className={styles.tourLink}><ScanLine size={16} aria-hidden="true" /> 360° tour status <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </RoomDetailGallery>

          <div className={styles.stayLayout}>
            <RoomInformation room={room} />
            <RoomBooking key={room.id} roomId={room.id} />
          </div>

          <section id="room-tour" className={styles.tour} aria-labelledby="room-tour-title" tabIndex={-1}>
            <div className={styles.tourPhoto}>
              <Image src={room.photographs[0].src} alt={room.photographs[0].alt} fill sizes="(max-width: 740px) 92vw, 43vw" />
              {room.photographs[0].illustrative && <span className={styles.photoNote}>Illustrative room imagery</span>}
            </div>
            <div className={styles.tourCopy}>
              <p className={styles.label}>Explore The Room</p>
              <CurtainText id="room-tour-title" className={styles.sectionTitle} lines={["Step Inside"]} />
              <p>The 360° tour will be available once panoramic photography for {room.name} is ready.</p>
            </div>
            <span className={styles.tourMark}>Awaiting photography</span>
          </section>

          <section className={styles.otherRooms} aria-labelledby="other-rooms-title">
            <div>
              <h2 className={styles.sectionTitle} id="other-rooms-title">Explore Other Rooms</h2>
              <Link href={roomIndex} className={styles.textLink}>Return to all rooms <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            <nav aria-label="Explore other rooms" className={styles.otherLinks}>
              <Link href={`/rooms/${previous.slug}`}><ArrowLeft size={20} aria-hidden="true" /><span><small>Previous room</small>{previous.name}</span></Link>
              <Link href={`/rooms/${next.slug}`}><span><small>Next room</small>{next.name}</span><ArrowRight size={20} aria-hidden="true" /></Link>
            </nav>
          </section>
        </div>
      </main>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}

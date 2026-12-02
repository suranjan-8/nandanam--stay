import type { Accommodation, MediaAsset, Room } from "@/types/domain";

type RoomPhoto = Pick<MediaAsset, "src" | "alt" | "illustrative"> & { width: number; height: number };
type Confirmation<T> = T | null;

export type AccommodationRoom = {
  id: Room["id"];
  slug: string;
  number: string;
  name: string;
  floor: Room["floor"];
  description: string;
  photographs: readonly [RoomPhoto, ...RoomPhoto[]];
  bedConfiguration: Confirmation<string>;
  occupancy: Confirmation<number>;
  amenities: Confirmation<readonly string[]>;
  bathroom: Confirmation<string>;
  accessibility: Confirmation<string>;
  pricing: Confirmation<{ currency: "INR"; nightlyRatePaise: number }>;
  availability: { kind: "demonstration"; status: "unconfirmed" };
};

const illustrativeBedrooms = "/images/illustrative/accommodation";
const scenes = [
  "Illustrative bedroom with tall timber windows, pale linen and exposed ceiling beams",
  "Illustrative bedroom opening through timber doors onto a garden",
  "Illustrative bedroom with a bench, pale linen and shuttered windows",
  "Illustrative bedroom with an exposed roof and open veranda doors",
  "Illustrative bedroom with timber flooring and a wide shuttered window",
];

export const accommodationRooms: readonly AccommodationRoom[] = scenes.map((alt, index) => {
  const number = String(index + 1).padStart(2, "0");
  const floor = index < 3 ? "ground" : "first";
  return {
    id: `room-${index + 1}`,
    slug: `room-${number}`,
    number,
    name: `Room ${number}`,
    floor,
    description: `One of the residence’s five bedrooms, on the ${floor} floor.`,
    photographs: [{ src: `${illustrativeBedrooms}/bedroom-${index + 1}.webp`, alt, illustrative: true, width: 1600, height: 900 }],
    bedConfiguration: null,
    occupancy: null,
    amenities: null,
    bathroom: null,
    accessibility: null,
    pricing: null,
    availability: { kind: "demonstration", status: "unconfirmed" },
  };
});

export const roomFloor = { ground: "Ground floor", first: "First floor" } as const;

export const roomArrivalPhoto: RoomPhoto = {
  src: `${illustrativeBedrooms}/bedroom-doorway.webp`,
  alt: "Illustrative bedroom framed by a timber doorway and warmed by afternoon sunlight",
  illustrative: true,
  width: 1672,
  height: 941,
};

export const accommodationLabels = { rooms: "Individual Rooms", residence: "Entire Residence" } as const;

export function accommodationBookingHref(mode: Accommodation["mode"], room?: AccommodationRoom) {
  const query = new URLSearchParams({ mode });
  if (mode === "rooms" && room) query.set("room", room.id);
  return `/booking?${query}`;
}

export function readAccommodation(parameters: Pick<URLSearchParams, "getAll">) {
  const modes = parameters.getAll("mode");
  const ids = parameters.getAll("room");
  if (!modes.length && !ids.length) return { kind: "absent" } as const;
  const mode = modes[0];
  if (modes.length !== 1 || (mode !== "rooms" && mode !== "residence") || ids.length > 1 || (mode === "residence" && ids.length)) {
    return { kind: "invalid" } as const;
  }
  const room = ids.length ? accommodationRooms.find(({ id }) => id === ids[0]) : undefined;
  if (ids.length && !room) return { kind: "invalid" } as const;
  return { kind: "valid", mode, room } as const;
}

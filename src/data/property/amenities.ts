import { facilities } from "@/data/property";

export type AmenityPhoto = {
  src: string;
  alt: string;
  source: "property" | "illustrative";
  position?: string;
};

type AmenityId = "library" | "kitchen" | "garden" | "living" | "verandah";
type Amenity = {
  id: AmenityId;
  name: string;
  directoryName: string;
  category: "Indoor" | "Outdoor";
  line: string;
  description: string;
  photographs: readonly [AmenityPhoto, ...AmenityPhoto[]];
  facilities: readonly string[];
  access: "unconfirmed" | "shared" | "exclusive" | "request-only";
  verification: "listed" | "photographed";
};

const propertyImages = "/images/property/spatial-explorer";
const illustrative = "/images/illustrative";

export const verandahPhoto: AmenityPhoto = {
  src: `${propertyImages}/verandah.webp`,
  alt: "The covered front verandah of Nandanam Stay and its sunlit timber columns",
  source: "property",
  position: "72% 17%",
};

export const amenitiesOverviewPhoto: AmenityPhoto = {
  src: `${propertyImages}/exterior.webp`,
  alt: "The front of Nandanam Stay with its tiled roof and pillared verandah",
  source: "property",
  position: "50% 24%",
};

export const amenities: readonly Amenity[] = [
  {
    id: "library", name: "Library", directoryName: "Library", category: "Indoor",
    line: "A space to slow down.",
    description: "A quiet corner to read, reflect and unwind.",
    photographs: [{ src: `${illustrative}/gallery/reading-room.webp`, alt: "An illustrative reading corner with shelves and a cane chair", source: "illustrative", position: "57% center" }],
    facilities: [],
    access: facilities.find(({ name }) => name === "Library")?.access ?? "unconfirmed",
    verification: "listed",
  },
  {
    id: "kitchen", name: "Kitchen", directoryName: "Kitchen", category: "Indoor",
    line: "The comforts of home.",
    description: "Ask the owner about cooking arrangements.",
    photographs: [{ src: `${illustrative}/amenities/kitchen.webp`, alt: "An illustrative kitchen with timber cabinetry and a sunlit window", source: "illustrative", position: "55% center" }],
    facilities: [],
    access: facilities.find(({ name }) => name === "Kitchen")?.access ?? "unconfirmed",
    verification: "listed",
  },
  {
    id: "garden", name: "Garden", directoryName: "Garden", category: "Outdoor",
    line: "Closer to nature.",
    description: "The garden is part of the residence’s outdoor spaces.",
    photographs: [{ src: `${illustrative}/hero/garden.webp`, alt: "An illustrative tropical garden", source: "illustrative", position: "52% center" }],
    facilities: [],
    access: facilities.find(({ name }) => name === "Garden")?.access ?? "unconfirmed",
    verification: "listed",
  },
  {
    id: "living", name: "Living", directoryName: "Living Room", category: "Indoor",
    line: "Space to come together.",
    description: "The living hall is a place to gather within the residence.",
    photographs: [{ src: `${propertyImages}/entrance-hall.webp`, alt: "The entrance and living hall at Nandanam Stay", source: "property", position: "58% center" }],
    facilities: [],
    access: facilities.find(({ name }) => name === "Living hall")?.access ?? "unconfirmed",
    verification: "photographed",
  },
  {
    id: "verandah", name: "Verandah", directoryName: "Verandah", category: "Outdoor",
    line: "Unhurried moments.",
    description: "The covered front verandah looks onto the tiled forecourt.",
    photographs: [verandahPhoto],
    facilities: [],
    access: facilities.find(({ name }) => name === "Verandah")?.access ?? "unconfirmed",
    verification: "photographed",
  },
];

type GuestFacility = {
  id: string;
  name: string;
  icon: "wifi" | "air" | "water" | "tea" | "towels";
  access: string;
  accommodation: "both" | "individual-rooms" | "entire-residence";
};

// Only add a facility once its availability and accommodation access are verified.
export const guestFacilities: readonly GuestFacility[] = [];

export const accessCopy = {
  unconfirmed: "Guest access awaits confirmation.",
  shared: "Shared guest access.",
  exclusive: "Exclusive access for the applicable stay.",
  "request-only": "Access by arrangement.",
} as const;

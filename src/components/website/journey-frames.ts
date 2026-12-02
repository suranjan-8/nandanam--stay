import { destinationImage } from "@/data/property/palakkad-destinations";
import { countryside } from "@/data/property/palakkad-journey";

export type JourneyFrame = {
  section: string;
  width: number;
  height: number;
  subject: string;
  motion: string;
  source: string | null;
  provenance?: "property" | "illustrative" | "destination";
  objectPosition?: string;
  sizes?: string;
  showIllustrativeCredit?: boolean;
  kind?: "botanical";
  poster?: string;
};

function frame(section: string, width: number, height: number, subject: string, motion: string, kind?: "botanical"): JourneyFrame {
  return { section, width, height, subject, motion, source: null, kind };
}

function botanical(section: string, size: number, subject: string, motion: string, asset: "garden" | "sunlit-canopy" | "lower-crossing" | "corner-canopy" | "palakkad-edge" | "timber-edge" | "sprig"): JourneyFrame {
  const path = "/images/illustrative/journey/kanikonna-" + asset;
  return { ...frame(section, size, size, subject, motion, "botanical"), source: path + ".webm", poster: path + ".webp" };
}

const exteriorPhoto = "/images/property/spatial-explorer/exterior.webp";
const verandahPhoto = "/images/property/spatial-explorer/verandah.webp";
const stayPhotoDirectory = "/images/illustrative/journey/photography";
const stayPhotoSizes = "(max-width: 600px) 70vw, (max-width: 900px) 52vw, (max-width: 1431px) 41vw, 587px";

// Pixel measurements come from the 1440 × 900 reference capture. The frame
// proportions are independent of its source, including when no source is set.
export const journeyFrames = {
  opening: { ...frame("Opening", 1425, 1283, "Residence façade", "Aperture, then camera pullback"), source: null, provenance: "property", objectPosition: "51% center" },
  approachDetail: { ...frame("Approach", 562, 281, "Timber and tiled roof detail", "Foreground rise and rotation"), source: null, provenance: "property", objectPosition: "center top" },
  approachWide: { ...frame("Approach", 1425, 1069, "Arrival through the forecourt", "Wide mask and scale"), source: null, provenance: "property", objectPosition: "51% center" },
  canopy: { ...botanical("Concept", 1120, "Sunlit hanging Kanikonna canopy", "Scroll-linked outer position", "sunlit-canopy"), height: 568 },
  sharedSprig: botanical("Concept to verandah", 880, "Continuous lower Golden Shower branch between the first two scenes", "Fixed track anchor", "lower-crossing"),
  verandah: { ...frame("Horizontal passage", 799, 1220, "Tall verandah composition", "Independent track drift and crop scale"), source: null, provenance: "property", objectPosition: "29% center" },
  locationCanopy: botanical("Location to landscape", 720, "Golden Shower canopy extending from the right", "Horizontal and vertical handoff", "palakkad-edge"),
  locationWide: { ...frame("Palakkad", 1425, 1247, "Palakkad landscape", "Expanding landscape mask"), source: destinationImage(countryside), provenance: "destination", objectPosition: `var(--landscape-photo-position, ${countryside.objectPosition ?? "center"})` },
  cloudNear: { ...frame("Palakkad", 966, 540, "Near atmospheric layer", "Foreground parallax"), source: "/images/illustrative/journey/mist-near.webp", provenance: "illustrative" },
  cloudMiddle: { ...frame("Palakkad", 829, 432, "Middle atmospheric layer", "Mid-speed parallax"), source: "/images/illustrative/journey/mist-middle.webp", provenance: "illustrative" },
  cloudFar: { ...frame("Palakkad", 696, 432, "Far atmospheric layer", "Slow parallax"), source: "/images/illustrative/journey/mist-far.webp", provenance: "illustrative" },
  groundRoom: { ...frame("Accommodation", 587, 783, "Ground-floor accommodation", "Portrait wipe and scale"), source: `${stayPhotoDirectory}/09-ground-floor.webp`, provenance: "illustrative", sizes: stayPhotoSizes },
  firstRoom: { ...frame("Accommodation", 587, 783, "First-floor accommodation", "Portrait wipe and scale"), source: `${stayPhotoDirectory}/10-first-floor.webp`, provenance: "illustrative", sizes: stayPhotoSizes },
  residence: { ...frame("Accommodation", 587, 783, "Entire residence", "Portrait wipe and scale"), source: `${stayPhotoDirectory}/11-entire-residence.webp`, provenance: "illustrative", sizes: stayPhotoSizes },
  roomsSprig: botanical("Accommodation", 720, "Golden Shower canopy entering from the right", "Slow foreground drift", "corner-canopy"),
  gathering: {
    ...frame("Lifestyle", 1425, 1260, "Shared gathering spaces", "Full-width expansion"),
    source: "/images/illustrative/journey/photography/12-kerala-living-room.webp",
    provenance: "illustrative", showIllustrativeCredit: true, sizes: "115vw", objectPosition: "40% center",
  },
  gardenSprig: botanical("Lifestyle", 570, "Hanging Golden Shower garden branch", "Foreground rise", "garden"),
  garden: {
    ...frame("Amenities", 488, 650, "Garden and outdoor living", "Portrait reveal"),
    source: "/images/illustrative/journey/photography/14-pariyaram-garden.webp",
    provenance: "illustrative", showIllustrativeCredit: true, sizes: "32vw",
  },
  library: {
    ...frame("Amenities", 855, 641, "Quiet reading space", "Offset landscape reveal"),
    source: "/images/illustrative/journey/photography/13-reading-room.webp",
    provenance: "illustrative", showIllustrativeCredit: true, sizes: "60vw",
  },
  interiors: {
    ...frame("Amenities", 1667, 1042, "Shared kitchen and living spaces", "Wide scale and parallax"),
    source: "/images/illustrative/journey/photography/15-shared-interiors.webp",
    provenance: "illustrative", showIllustrativeCredit: true, sizes: "(min-width: 1880px) 1850px, 100vw",
  },
  architecture: frame("Architecture", 1069, 1171, "Residence architecture", "Image reveal under oversized type"),
  architectureLeft: botanical("Architecture to closing", 984, "Lower architectural canopy entering from the right", "Outer foreground drift", "sprig"),
  architectureRight: botanical("Amenities to architecture", 957, "Upper architectural canopy entering from the right", "Counter-moving foreground drift", "timber-edge"),
  invitation: frame("Closing", 1425, 2186, "A final view of Nandanam", "Tall crop into the invitation"),
} satisfies Record<string, JourneyFrame>;

export type JourneyFrameId = keyof typeof journeyFrames;

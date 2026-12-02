export const galleryCategories = ["All", "Home", "Rooms", "Garden", "Experiences"] as const;
export type GalleryCategory = typeof galleryCategories[number];

export type GalleryPhoto = {
  id: string;
  category: Exclude<GalleryCategory, "All">;
  src: string;
  width: number;
  height: number;
  title: string;
  alt: string;
  source: "property" | "illustrative" | "destination";
  credit?: string;
  position?: string;
  crop?: { scale: number; origin: string };
};

const propertyImages = "/images/property/spatial-explorer";
const illustrative = "/images/illustrative";

export const galleryPhotos: readonly GalleryPhoto[] = [
  { id: "morning", category: "Garden", src: `${illustrative}/experience/morning.webp`, width: 1200, height: 1200, title: "Morning in the garden", alt: "A woven chair at the edge of a sunlit tropical lawn", source: "illustrative", position: "32% center" },
  { id: "reading", category: "Rooms", src: `${illustrative}/gallery/reading-room.webp`, width: 880, height: 1222, title: "A quiet reading corner", alt: "A cane chair and bookshelves beside a timber-framed window", source: "illustrative" },
  { id: "verandah", category: "Home", src: `${propertyImages}/verandah.webp`, width: 720, height: 555, title: "The front verandah", alt: "Sunlight on the front steps, columns and stone cladding at Nandanam Stay", source: "property", position: "55% center" },
  { id: "table", category: "Experiences", src: `${illustrative}/gallery/table.webp`, width: 880, height: 963, title: "Small details at home", alt: "Brass vessels and a vase of red flowers on a sunlit timber table", source: "illustrative" },
  { id: "exterior", category: "Home", src: `${propertyImages}/exterior.webp`, width: 720, height: 515, title: "The residence from the forecourt", alt: "The wide facade of Nandanam Stay, with terracotta roofs and a tiled forecourt", source: "property", position: "57% center" },
  { id: "entrance", category: "Home", src: `${propertyImages}/entrance-hall.webp`, width: 1050, height: 591, title: "The entrance and living hall", alt: "The polished floor, timber trim and raised platform inside the main hall", source: "property" },
  { id: "bedroom", category: "Rooms", src: `${illustrative}/accommodation/bedroom-doorway.webp`, width: 1672, height: 941, title: "Light across the bedroom", alt: "Late light across linen bedding, timber shutters and a wooden doorway", source: "illustrative", position: "68% center" },
  { id: "courtyard", category: "Garden", src: `${illustrative}/story/courtyard-doorway.webp`, width: 1600, height: 900, title: "Through the courtyard doorway", alt: "A tropical courtyard framed by a pair of wooden doors", source: "illustrative" },
  { id: "evening", category: "Experiences", src: `${illustrative}/experience/evening.webp`, width: 1200, height: 1200, title: "Around the fire", alt: "A small fire in a stone ring beside a house at dusk", source: "illustrative", position: "66% center" },
];

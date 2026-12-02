import { galleryPhotos, type GalleryPhoto } from "./gallery";

export const exhibitionCategories = ["All", "Residence", "Rooms", "Garden", "Details"] as const;
export type ExhibitionCategory = typeof exhibitionCategories[number];

export type ExhibitionPhoto = GalleryPhoto & {
  collection: Exclude<ExhibitionCategory, "All">;
  order: number;
};

function fromLibrary(id: string, collection: ExhibitionPhoto["collection"]) {
  const photo = galleryPhotos.find((entry) => entry.id === id);
  if (!photo) throw new Error(`Missing gallery photograph ${id}`);
  return { ...photo, collection };
}

const photographs = [
  { ...fromLibrary("exterior", "Residence"), position: "center 31%" },
  fromLibrary("morning", "Garden"),
  fromLibrary("verandah", "Residence"),
  fromLibrary("reading", "Rooms"),
  {
    id: "garden-verandah", category: "Garden", collection: "Garden", source: "illustrative",
    src: "/images/illustrative/experience/living-path-verandah.webp", width: 1774, height: 887,
    title: "Looking out to the garden", alt: "A shaded verandah looking across a bright tropical garden",
    position: "36% center",
  },
  fromLibrary("entrance", "Residence"),
  fromLibrary("bedroom", "Rooms"),
  {
    id: "turned-timber", category: "Home", collection: "Details", source: "illustrative",
    src: "/images/illustrative/story/verandah-timber.webp", width: 1600, height: 900,
    title: "Turned timber", alt: "Light on the carved bases of timber columns beside tropical plants",
  },
  fromLibrary("table", "Details"),
  fromLibrary("courtyard", "Garden"),
  {
    id: "twilight", category: "Experiences", collection: "Garden", source: "illustrative",
    src: "/images/illustrative/experience/living-path-twilight.webp", width: 1000, height: 667,
    title: "Palms at twilight", alt: "Palm silhouettes against an orange evening sky",
    position: "42% center",
  },
] satisfies Omit<ExhibitionPhoto, "order">[];

export const exhibitionPhotos: readonly ExhibitionPhoto[] = photographs.map((photo, index) => ({ ...photo, order: index + 1 }));
export const featuredPhotos = ["exterior", "morning", "entrance", "bedroom", "turned-timber", "twilight"]
  .map((id) => exhibitionPhotos.find((photo) => photo.id === id)!);

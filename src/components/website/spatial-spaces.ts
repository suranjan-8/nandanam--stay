import { demoRooms } from "@/data/demo/rooms";

export type Floor = "ground" | "first";
export type Point = readonly [number, number, number];

type Photo = { src: string; alt: string; caption: string; position?: string };
export type Space = {
  id: string;
  name: string;
  title: string;
  description: string;
  icon: "entry" | "bed" | "living" | "dining" | "porch" | "kitchen" | "library";
  photos?: Photo[];
  floor?: Floor;
  point?: Point;
  href: string;
};

const propertyPhotos = "/images/property/spatial-explorer";
const bedroomPoints: Point[] = [[-3.9, 1.66, 1.1], [3.65, 1.68, 0.72], [3.1, 1.91, -2], [-2.7, 1.43, 0.88], [2.85, 1.43, 0.82]];
const bedrooms: Space[] = demoRooms.map((room, index) => ({
  id: room.id,
  name: room.label,
  title: room.label,
  description: `${room.label} is listed on the ${room.floor} floor in the property brief. The marker shows a conceptual position.`,
  icon: "bed",
  floor: room.floor,
  point: bedroomPoints[index],
  photos: [{
    src: `/images/illustrative/accommodation/${index === 0 ? "bedroom-doorway" : `bedroom-${index + 1}`}.webp`,
    alt: "Illustrative bedroom with timber furniture and natural linen",
    caption: "Illustrative imagery",
  }],
  href: "/rooms",
}));

export const spaces: Space[] = [
  {
    id: "entrance",
    name: "Main Entrance",
    title: "The Entrance Hall",
    description: "A high ceiling, polished ivory floor and timber trim frame the raised platform and traditional columns at the heart of the entrance hall.",
    icon: "entry",
    point: [0, 1.52, 2.05],
    photos: [
      { src: `${propertyPhotos}/entrance-hall.webp`, alt: "The Nandanam Stay entrance hall with a polished floor, timber columns and brass lamps", caption: "Entrance hall photograph" },
      { src: `${propertyPhotos}/exterior.webp`, alt: "The Nandanam Stay façade with terracotta roofs, a white gable and a tiled forecourt", caption: "Exterior photograph", position: "center 40%" },
    ],
    href: "/residence",
  },
  bedrooms[0], bedrooms[1],
  { id: "living", name: "Living Area", title: "The Living Area", description: "The property brief lists a living hall. Its position and relationship to the other rooms await confirmation.", icon: "living", href: "/residence" },
  { id: "dining", name: "Dining", title: "The Dining Area", description: "Dining is listed in the property brief. The room’s position and arrangement await confirmation.", icon: "dining", href: "/residence" },
  {
    id: "verandah", name: "Verandah", title: "The Front Verandah",
    description: "The supplied exterior photographs show a covered verandah with rounded timber-toned columns, stone cladding and steps leading up from the forecourt.",
    icon: "porch",
    photos: [
      { src: `${propertyPhotos}/verandah.webp`, alt: "Sunlit verandah columns, stone cladding and the entrance steps", caption: "Verandah photograph" },
      { src: `${propertyPhotos}/exterior.webp`, alt: "Front verandah and four columns seen from the forecourt", caption: "Exterior photograph", position: "center 42%" },
    ],
    href: "/residence",
  },
  bedrooms[2], bedrooms[3], bedrooms[4],
  { id: "kitchen", name: "Kitchen", title: "The Kitchen", description: "A kitchen is listed in the property brief. Its layout and access arrangements await confirmation.", icon: "kitchen", href: "/residence" },
  { id: "library", name: "Library", title: "The Library", description: "A library is listed in the property brief. Its location and arrangement await confirmation.", icon: "library", href: "/residence" },
  { id: "balcony", name: "Balcony", title: "The Balcony", description: "A balcony is listed in the property brief. Its layout and access arrangements await confirmation.", icon: "porch", href: "/residence" },
];

export const markers = spaces.filter((space) => space.point);

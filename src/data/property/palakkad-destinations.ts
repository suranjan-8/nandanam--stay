export const atlasCategories = ["All Destinations", "Nature", "Heritage", "Food", "Essentials"] as const;
export type AtlasCategory = typeof atlasCategories[number];
export type Coordinates = readonly [longitude: number, latitude: number];

export type Destination = {
  id: string;
  category: Exclude<AtlasCategory, "All Destinations">;
  name: string;
  description: string;
  localArea: string;
  coordinates: Coordinates;
  markerOffset: readonly [number, number];
  objectPosition?: string;
  source: string;
  photo: { alt: string; author: string; file: string; license: "by/4.0" | "by-sa/3.0" | "by-sa/4.0" };
};

export const atlasDestinations: readonly Destination[] = [
  {
    id: "countryside",
    category: "Nature",
    name: "Palakkad countryside",
    description: "Paddy fields stretch towards the Western Ghats on the outskirts of Kollengode.",
    localArea: "Kollengode",
    coordinates: [76.6908, 10.6139],
    markerOffset: [38, 28],
    objectPosition: "center 52%",
    source: "https://www.keralatourism.org/malabar/destination_detailed_view/kollengode/54",
    photo: { alt: "Green paddy fields, palms and the Western Ghats at Kollengode", author: "Harif K", file: "Kollengode_1.jpg", license: "by/4.0" },
  },
  {
    id: "fort",
    category: "Heritage",
    name: "Palakkad Fort",
    description: "Stone ramparts and a moat enclose this historic fort in the heart of Palakkad.",
    localArea: "Palakkad town",
    coordinates: [76.6566885, 10.7637251],
    markerOffset: [-30, 37],
    objectPosition: "center 50%",
    source: "https://www.keralatourism.org/kerala-article/2020/palakkad-fort/1024/",
    photo: { alt: "Aerial view of Palakkad Fort, its stone walls and surrounding moat", author: "Shafeeq basheer", file: "Palakkad_Tipu_Fort.jpg", license: "by-sa/4.0" },
  },
  {
    id: "dhoni",
    category: "Nature",
    name: "Dhoni Waterfalls",
    description: "A forest trail leads into the Dhoni hills. Check access with the forest office before visiting.",
    localArea: "Dhoni Reserve Forest",
    coordinates: [76.6222623, 10.8604466],
    markerOffset: [-25, -33],
    objectPosition: "center 49%",
    source: "https://www.keralatourism.org/malabar/dhoni/42",
    photo: { alt: "Rocky stream beneath the forest canopy at Dhoni", author: "Abhishek Jacob", file: "Dhoni_forest.jpg", license: "by-sa/3.0" },
  },
  {
    id: "kalpathy",
    category: "Heritage",
    name: "Kalpathy",
    description: "Rows of traditional agraharam houses line the streets of this heritage village, known for its chariot festival.",
    localArea: "Kalpathy Heritage Village",
    coordinates: [76.647908, 10.794928],
    markerOffset: [-68, -4],
    objectPosition: "center 53%",
    source: "https://www.keralatourism.org/kerala-article/2021/kalpathi-heritage-village/1133",
    photo: { alt: "View along a street between red-tiled roofs in Kalpathy", author: "Itsn4kul10", file: "Kalpathy_02.jpg", license: "by-sa/4.0" },
  },
  {
    id: "malampuzha",
    category: "Nature",
    name: "Malampuzha",
    description: "Gardens and a dam sit below the hills of the Western Ghats, beside an expansive reservoir.",
    localArea: "Malampuzha Dam and Garden",
    coordinates: [76.6836488, 10.8309256],
    markerOffset: [54, -31],
    objectPosition: "center 57%",
    source: "https://www.keralatourism.org/malabar/malampuzha-dam-garden/45",
    photo: { alt: "Malampuzha reservoir reflecting clouds and the hills of the Western Ghats", author: "LiteraryDP", file: "Malampuzha_reservoir_lake_and_Western_Ghats_hills_Kerala.jpg", license: "by-sa/4.0" },
  },
];

export const destinationImage = (destination: Destination) => `/images/destinations/palakkad/${destination.id}.webp`;
export const destinationNumber = (destination: Destination) => String(atlasDestinations.indexOf(destination) + 1).padStart(2, "0");
export const destinationMap = ({ coordinates: [longitude, latitude] }: Destination) =>
  `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;

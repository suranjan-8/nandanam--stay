import { atlasDestinations, destinationImage, type Destination } from "@/data/property/palakkad-destinations";
import type { GalleryPhoto } from "@/data/property/gallery";

export const expeditionPlaces = [...atlasDestinations.slice(1), atlasDestinations[0]];
export const expeditionNumber = (place: Destination) => String(expeditionPlaces.indexOf(place) + 1).padStart(2, "0");
export const countryside = atlasDestinations[0];

const dimensions: Record<string, readonly [number, number]> = {
  fort: [1293, 970], dhoni: [1280, 854], kalpathy: [960, 540], malampuzha: [960, 720], countryside: [1500, 1125],
};

export const expeditionPhotos: readonly GalleryPhoto[] = expeditionPlaces.map((place) => ({
  id: place.id,
  category: "Experiences",
  src: destinationImage(place),
  width: dimensions[place.id][0],
  height: dimensions[place.id][1],
  title: place.name,
  alt: place.photo.alt,
  position: place.objectPosition,
  source: "destination",
  credit: `${place.photo.author} · CC ${place.photo.license.replace("/", " ").toUpperCase()}`,
}));

export function directionsFor(place: Destination) {
  const [longitude, latitude] = place.coordinates;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

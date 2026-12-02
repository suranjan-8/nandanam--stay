import type { Room } from "@/types/domain";
import { accommodationRooms } from "@/data/property/accommodation";

export const demoRooms: Room[] = accommodationRooms.map(({ id, number, floor, occupancy }) => ({
  id,
  label: `Bedroom ${number}`,
  floor,
  capacity: occupancy,
  nightlyRatePaise: 250000,
}));

export const demoResidenceRatePaise = 1100000;

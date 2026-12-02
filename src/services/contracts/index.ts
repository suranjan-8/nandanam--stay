import type {Property,Room,Stay,Availability,Accommodation,BookingQuote,DateBlock} from "@/types/domain";
export interface PropertyService {get():Promise<Property>}
export interface RoomService {list():Promise<Room[]>}
export interface AvailabilityService {check(stay:Stay):Promise<Availability>;block(input:DateBlock):Promise<void>;unblock(id:string):Promise<void>}
export interface PricingService {quote(stay:Stay,accommodation:Accommodation):Promise<BookingQuote>}
export interface DemoServices {property:PropertyService;rooms:RoomService;availability:AvailabilityService;pricing:PricingService;reset():void}

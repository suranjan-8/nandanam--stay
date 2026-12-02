import type {Stay} from "@/types/domain";
function dateValue(date:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error("Invalid date");const n=Date.parse(date+"T00:00:00Z");if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==date)throw new Error("Invalid date");return n;}
export function nights(stay:Stay){const n=(dateValue(stay.checkOut)-dateValue(stay.checkIn))/86400000;if(n<=0)throw new Error("Check-out must follow check-in");return n;}
export function overlaps(a:Stay,b:Stay){return a.checkIn<b.checkOut&&b.checkIn<a.checkOut;}

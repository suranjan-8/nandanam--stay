import type {DemoServices} from "@/services/contracts";
import type {DateBlock} from "@/types/domain";
import {property} from "@/data/property";
import {demoRooms,demoResidenceRatePaise} from "@/data/demo/rooms";
import {nights,overlaps} from "@/lib/stay";
export function createDemoServices():DemoServices {
 let blocks:DateBlock[]=[];
 const rooms=structuredClone(demoRooms);
 return {
 property:{async get(){return structuredClone(property)}},
 rooms:{async list(){return structuredClone(rooms)}},
 availability:{async check(stay){nights(stay);const availableRoomIds=rooms.filter(r=>!blocks.some(b=>b.roomId===r.id&&overlaps(b.stay,stay))).map(r=>r.id);return {availableRoomIds,residenceAvailable:availableRoomIds.length===rooms.length,demo:true}},async block(input){nights(input.stay);if(!rooms.some(r=>r.id===input.roomId)||blocks.some(b=>b.id===input.id))throw new Error("Invalid or duplicate block");blocks.push(structuredClone(input));},async unblock(id){blocks=blocks.filter(b=>b.id!==id)}},
 pricing:{async quote(stay,accommodation){const n=nights(stay);let lines:{label:string;amountPaise:number}[];if(accommodation.mode==="residence")lines=[{label:`Entire residence × ${n} nights`,amountPaise:demoResidenceRatePaise*n}];else{const ids=accommodation.roomIds;if(!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!rooms.some(r=>r.id===id)))throw new Error("Invalid room selection");lines=rooms.filter(r=>ids.includes(r.id)).map(r=>({label:`${r.label} × ${n} nights`,amountPaise:r.nightlyRatePaise*n}));}return {currency:"INR",lines,totalPaise:lines.reduce((sum,l)=>sum+l.amountPaise,0),demo:true}}},
 reset(){blocks=[]}
 };
}

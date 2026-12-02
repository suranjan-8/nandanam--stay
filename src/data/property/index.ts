import type {Property,Facility} from "@/types/domain";
export const property:Property={name:"Nandanam Stay",location:"Palakkad, Kerala, India",bedrooms:5,verification:"owner-pending"};
export const facilities:Facility[]=["Living hall","Kitchen","Dining area","Library","Balcony","Garden","Verandah","Parking","Bonfire","Cook facility"].map((name,i)=>({id:`facility-${i+1}`,name,access:"unconfirmed",chargePaise:null}));

export const business = { mode:"demo", bookingModes:["rooms","residence"], pricing:"flexible", approval:"hybrid", payment:"flexible", policies:"fixed", occupancy:"unconfirmed", facilityAccess:"unconfirmed" } as const;
export const policies = { status:"unconfirmed", checkIn:null, checkOut:null, cancellation:null, refund:null, houseRules:null } as const;
export const demoBookingGuests = { min: 1, max: 10 } as const;

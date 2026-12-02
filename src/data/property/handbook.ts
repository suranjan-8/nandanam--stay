import { business } from "@/config/business";
import { facilities, property } from "@/data/property";

type HandbookStatus = "property-record" | "preview" | "owner-pending";

export type HandbookQuestion = {
  id: string;
  question: string;
  answer: string;
  keywords: readonly string[];
  status: HandbookStatus;
  link?: { label: string; href: string };
  updatedAt?: string;
};

export type HandbookChapter = {
  id: string;
  slug: string;
  title: string;
  description: string;
  questions: readonly HandbookQuestion[];
};

export const handbookChapters: readonly HandbookChapter[] = [
  {
    id: "01", slug: "arrival-departure", title: "Arrival & departure", description: "Check-in, check-out and arrival arrangements",
    questions: [
      { id: "check-in", question: "What are the check-in and check-out times?", answer: "Check-in and check-out times are awaiting owner confirmation.", keywords: ["arrival", "departure", "hours", "time"], status: "owner-pending" },
      { id: "early-arrival", question: "Can I arrive early?", answer: "Early check-in arrangements are awaiting owner confirmation.", keywords: ["early check-in", "luggage", "arrival"], status: "owner-pending" },
      { id: "late-departure", question: "Can I leave later?", answer: "Late check-out arrangements are awaiting owner confirmation.", keywords: ["late check-out", "departure", "extension"], status: "owner-pending" },
      { id: "arrival-instructions", question: "Where can I find arrival instructions?", answer: "Access instructions and directions to the residence are awaiting owner confirmation.", keywords: ["directions", "address", "keys", "parking", "access"], status: "owner-pending" },
    ],
  },
  {
    id: "02", slug: "booking-payments", title: "Booking & payments", description: "Stay options, confirmations and payment information",
    questions: [
      { id: "room-booking", question: "Can I choose an individual room?", answer: "The booking preview supports individual room selection.", keywords: ["bedroom", "reservation", "individual"], status: "preview", link: { label: "Explore the rooms", href: "/rooms" } },
      { id: "residence-booking", question: "Can I choose the entire residence?", answer: "The booking preview supports selecting the entire residence.", keywords: ["whole house", "private stay", "group"], status: "preview", link: { label: "Explore the residence", href: "/residence" } },
      { id: "booking-confirmation", question: "Will I receive a booking confirmation?", answer: business.mode === "demo" ? "This preview does not create reservations or send booking confirmations." : "The confirmation process is awaiting owner confirmation.", keywords: ["email", "reservation", "confirmation"], status: "preview" },
      { id: "payment-methods", question: "Which payment methods are accepted?", answer: "Accepted payment methods are awaiting owner confirmation. This preview does not process payments.", keywords: ["card", "UPI", "cash", "bank transfer"], status: "owner-pending" },
      { id: "payment-conditions", question: "When would payment be due?", answer: "Payment deadlines and deposit conditions are awaiting owner confirmation.", keywords: ["balance", "deposit", "advance", "charges"], status: "owner-pending" },
    ],
  },
  {
    id: "03", slug: "cancellation", title: "Cancellation", description: "Changes, cancellations and refunds",
    questions: [
      { id: "cancellation-conditions", question: "What are the cancellation conditions?", answer: "Cancellation windows and charges are awaiting owner confirmation.", keywords: ["cancel", "fees", "deadline"], status: "owner-pending" },
      { id: "reservation-changes", question: "Can I change a reservation?", answer: "The process for changing dates or guest details is awaiting owner confirmation.", keywords: ["modify", "amend", "reschedule"], status: "owner-pending" },
      { id: "refunds", question: "How would a refund work?", answer: "Refund eligibility, timing and processing are awaiting owner confirmation.", keywords: ["refund", "money back", "repayment"], status: "owner-pending" },
    ],
  },
  {
    id: "04", slug: "house-guidelines", title: "House guidelines", description: "Guest conduct, shared spaces and occupancy",
    questions: [
      { id: "guest-conduct", question: "What are the guidelines for guests?", answer: "Guest conduct guidelines are awaiting owner confirmation.", keywords: ["quiet hours", "visitors", "noise", "conduct"], status: "owner-pending" },
      { id: "facility-access", question: "Which facilities can I use during my stay?", answer: "Access, availability and any separate charges for individual facilities are awaiting owner confirmation.", keywords: ["amenities", "facilities", "kitchen", "parking", "garden"], status: "owner-pending", link: { label: "View the spaces", href: "/amenities" } },
      { id: "occupancy", question: "How many guests can stay?", answer: "Occupancy limits for rooms and the entire residence are awaiting owner confirmation.", keywords: ["capacity", "maximum guests", "groups", "children"], status: "owner-pending" },
      { id: "other-guidelines", question: "Where can I find other house rules?", answer: "Property-specific guidance, including any rules for pets, smoking or events, is awaiting owner confirmation.", keywords: ["pets", "smoking", "events", "rules"], status: "owner-pending" },
    ],
  },
  {
    id: "05", slug: "frequently-asked-questions", title: "Frequently asked questions", description: "The residence, its location and contact details",
    questions: [
      { id: "accommodation-options", question: "What accommodation options are shown?", answer: "The site presents individual rooms and the option to stay in the entire residence.", keywords: ["rooms", "stay options", "accommodation"], status: "property-record", link: { label: "Rooms & accommodation", href: "/rooms" } },
      { id: "location", question: "Where is Nandanam Stay?", answer: `Nandanam Stay is presented in ${property.location}. The precise address and arrival directions are awaiting owner confirmation.`, keywords: ["location", "map", "address", "Palakkad", "Kerala"], status: "property-record", link: { label: "Explore Palakkad", href: "/explore" } },
      { id: "bedrooms", question: "How many bedrooms are shown?", answer: `The current property information lists ${property.bedrooms} bedrooms.`, keywords: ["beds", "bedrooms", "five", "number of rooms"], status: "property-record", link: { label: "View the room index", href: "/rooms" } },
      { id: "available-spaces", question: "What spaces can I explore?", answer: `The property guide includes the ${facilities.filter(({ name }) => ["Living hall", "Kitchen", "Dining area", "Library", "Garden", "Verandah"].includes(name)).map(({ name }) => name.toLowerCase()).join(", ")}. Guest access is awaiting owner confirmation.`, keywords: ["rooms", "garden", "verandah", "dining", "amenities"], status: "property-record", link: { label: "Explore the amenities", href: "/amenities" } },
      { id: "contact", question: "How can I contact the property?", answer: "A property phone number and email address are awaiting owner confirmation.", keywords: ["contact", "phone", "email", "enquiry"], status: "owner-pending" },
    ],
  },
  {
    id: "06", slug: "privacy-terms", title: "Privacy & terms", description: "Information about the website preview",
    questions: [
      { id: "privacy", question: "How does the preview handle information?", answer: "The booking preview passes selected dates and guest count in the page URL. If you save an Explore Palakkad itinerary, its destinations are stored in your browser. The full privacy policy is awaiting publication.", keywords: ["privacy", "data", "URL", "local storage", "itinerary"], status: "preview" },
      { id: "demonstration", question: "Can I make a reservation on this website?", answer: "This website is a demonstration for presentation purposes. It does not create reservations or collect payments.", keywords: ["demo", "booking", "payment", "presentation"], status: "preview" },
      { id: "terms", question: "Where can I read the terms of a stay?", answer: "Owner-approved terms are awaiting publication. This handbook describes the website preview and does not establish terms for a reservation.", keywords: ["terms", "conditions", "agreement", "legal"], status: "owner-pending" },
    ],
  },
];

export function handbookSelection(hash: string) {
  if (hash === "policies") return { chapter: handbookChapters[3], question: undefined };
  for (const chapter of handbookChapters) {
    if (chapter.slug === hash) return { chapter, question: undefined };
    const question = chapter.questions.find(({ id }) => hash === id || hash === `${chapter.slug}--${id}`);
    if (question) return { chapter, question };
  }
  return { chapter: handbookChapters[0], question: undefined };
}

export function searchHandbook(query: string) {
  const terms = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (!terms.length) return [];
  return handbookChapters.flatMap((chapter) => chapter.questions.flatMap((question) => {
    const title = question.question.toLowerCase();
    const content = [chapter.title, question.answer, ...question.keywords].join(" ").toLowerCase();
    if (!terms.every((term) => title.includes(term) || content.includes(term))) return [];
    return [{ chapter, question, rank: terms.filter((term) => title.includes(term)).length }];
  })).sort((left, right) => right.rank - left.rank);
}

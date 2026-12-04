export type CatalogItem = { name: string; price: number };
export type Expert = {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  offeredServices: CatalogItem[];
  teachingServices: CatalogItem[];
};

export const demoExperts: Expert[] = [
  { name: "Amina Joseph", email: "amina@example.com", phone: "+255 712 000 001", skills: ["CV writing", "Career coaching"], offeredServices: [{ name: "ATS CV writing", price: 35000 }, { name: "Cover letter", price: 20000 }], teachingServices: [{ name: "Learn professional CV writing", price: 50000 }] },
  { name: "Baraka Hassan", email: "baraka@example.com", phone: "+255 754 000 002", skills: ["Graphic design", "Branding"], offeredServices: [{ name: "Logo design", price: 50000 }, { name: "Social media poster", price: 25000 }], teachingServices: [{ name: "Learn Canva design", price: 40000 }] },
];

export const slugify = (name: string) => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const formatTzs = (amount: number) => new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(amount);

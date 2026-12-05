export type CatalogItem = { name: string; price: number; within?: string; questions?: string[] };

export type Expert = {
  userId: string;
  name: string;
  email: string | null;
  phone: string | null;
  skills: string[];
  offeredServices: CatalogItem[];
  teachingServices: CatalogItem[];
  canViewContacts: boolean;
};

export type ExpertDirectoryRecord = {
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  skills: string[] | null;
  offered_services: unknown;
  teaching_services: unknown;
  can_view_contacts: boolean;
};

function normalizeCatalogItems(value: unknown): CatalogItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as { name?: unknown; price?: unknown; within?: unknown; questions?: unknown };
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const price = Number(item.price);
    const within = typeof item.within === "string" ? item.within.trim() : "";
    const questions = Array.isArray(item.questions) ? item.questions.filter((question): question is string => typeof question === "string").map((question) => question.trim()).filter(Boolean) : [];
    return name && Number.isFinite(price) && price > 0 ? [{ name, price, within, questions }] : [];
  });
}

export function mapExpertDirectoryRecord(value: unknown): Expert | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<ExpertDirectoryRecord>;
  if (typeof record.user_id !== "string" || !record.user_id) return null;
  return {
    userId: record.user_id,
    name: typeof record.full_name === "string" && record.full_name.trim() ? record.full_name.trim() : "KALO Expert",
    email: typeof record.email === "string" ? record.email : null,
    phone: typeof record.phone === "string" ? record.phone : null,
    skills: Array.isArray(record.skills) ? record.skills.filter((skill): skill is string => typeof skill === "string") : [],
    offeredServices: normalizeCatalogItems(record.offered_services),
    teachingServices: normalizeCatalogItems(record.teaching_services),
    canViewContacts: record.can_view_contacts === true,
  };
}

export const formatTzs = (amount: number) => new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(amount);

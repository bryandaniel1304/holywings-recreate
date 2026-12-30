import raw from "@/data/holywings.json";

export const OFFICIAL = "https://www.holywings.com";
export const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

export type BrandCategory = "ALL" | "LIVEBAR" | "BEACHCLUB" | "NIGHTCLUB" | "DINING" | "SPORTS" | "OTHERS";

export type Brand = {
  id: number;
  slug: string;
  name: string;
  category: Exclude<BrandCategory, "ALL">;
  categoryLabel: string;
  text: string;
  label: string;
  thumb: string;
  logo: string;
  video: string | null;
};

export type EventItem = {
  id: number;
  slug: string;
  title: string;
  outlet: string;
  image: string;
  date: string;
  featured: boolean;
  href: string;
};

export type Artist = { id: number; slug: string; name: string; type: string; image: string; href: string };
export type Article = { id: number; slug: string; title: string; image: string; dateLabel: string; href: string };
export type OutletRaw = { id: number; name: string; city: string };
export type Outlet = { id: number; name: string; city: string };

export const BRANDS = raw.brands as Brand[];
export const EVENTS = raw.events as EventItem[];
export const ARTISTS = raw.artists as Artist[];
export const ARTICLES = raw.articles as Article[];

const CITY_WORDS: Record<string, string> = {
  TEGAL: "TEGAL",
  SEMARANG: "SEMARANG",
  YOGYAKARTA: "YOGYAKARTA",
  CIREBON: "CIREBON",
  SOLO: "SOLO",
  MALANG: "MALANG",
  MEDAN: "MEDAN",
  JAKARTA: "JAKARTA",
  BANDUNG: "BANDUNG",
  TANGERANG: "TANGERANG",
  SAMARINDA: "SAMARINDA",
};

/**
 * A few outlet records from the public snapshot carry the brand name in the
 * `city` field ("HELENS NIGHT MART"). Derive the real city from the outlet name
 * so the picker never prints a brand as a location.
 */
function cleanCity(outlet: OutletRaw): string {
  const city = outlet.city.trim().toUpperCase();
  const looksLikeCity = city.length > 0 && !/HELEN|NIGHT|MART|SUPERHOUSE|LIVEHOUSE/.test(city);
  if (looksLikeCity) return city;
  const last = outlet.name.trim().toUpperCase().split(/\s+/).pop() ?? "";
  return CITY_WORDS[last] ?? (city || last);
}

export const OUTLETS: Outlet[] = (raw.outlets as OutletRaw[]).map((outlet) => ({
  id: outlet.id,
  name: outlet.name,
  city: cleanCity(outlet),
}));

export const BRAND_TABS: { key: BrandCategory; label: string; count: number }[] = (
  [
    { key: "ALL", label: "All" },
    { key: "LIVEBAR", label: "Livebar" },
    { key: "NIGHTCLUB", label: "Nightclub" },
    { key: "BEACHCLUB", label: "Beachclub" },
    { key: "DINING", label: "Dining" },
    { key: "SPORTS", label: "Sports" },
    { key: "OTHERS", label: "Others" },
  ] as const
).map((tab) => ({
  ...tab,
  count: tab.key === "ALL" ? BRANDS.length : BRANDS.filter((brand) => brand.category === tab.key).length,
}));

export const MOODS = {
  night: {
    label: "Nightlife",
    numeral: "PM",
    heroLede: "Live bars, nightclubs and stages that refuse to sleep — from the first pour to the last encore.",
    heroNote: "A house of daylife & nightlife",
  },
  day: {
    label: "Daylife",
    numeral: "AM",
    heroLede: "Beach clubs, long lunches and games that run until dusk — the bright half of the same address.",
    heroNote: "A house of daylife & nightlife",
  },
} as const;

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2026-12-29" → { day: "29", month: "December", weekday: "Tuesday", short: "29 Dec" } */
export function eventDate(date: string): { day: string; month: string; weekday: string; short: string } {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return { day: "—", month: "", weekday: "", short: date };
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = MONTHS_LONG[d.getUTCMonth()] ?? "";
  const weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getUTCDay()] ?? "";
  return { day, month, weekday, short: `${day} ${month.slice(0, 3)}` };
}

export function formatPickedDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  return `${day}, ${d.getUTCDate()} ${month} ${d.getUTCFullYear()}`;
}

export const CITY_LINE = ["Jakarta", "Bali", "Surabaya", "Bandung", "Makassar", "Medan"];
export const STORE_APP = "https://apps.apple.com/id/app/holywings/id1477590019?l=id";
export const STORE_PLAY = "https://play.google.com/store/apps/details?id=holywings.id.android&pli=1";

const MALAYSIA_REGIONS: Record<string, string> = {
  "01": "Johor",
  "02": "Kedah",
  "03": "Kelantan",
  "04": "Melaka",
  "05": "Negeri Sembilan",
  "06": "Pahang",
  "07": "Pulau Pinang",
  "08": "Perak",
  "09": "Perlis",
  "10": "Selangor",
  "11": "Terengganu",
  "12": "Sabah",
  "13": "Sarawak",
  "14": "Kuala Lumpur",
  "15": "Labuan",
  "16": "Putrajaya"
};

export function malaysiaState(
  country: string | null | undefined,
  region: string | null | undefined
): string {
  if (country !== "MY") {
    return country || "UNKNOWN";
  }

  if (!region) return "Unknown Malaysian State";

  const normalized = region
    .toUpperCase()
    .replace(/^MY-/, "")
    .trim();

  return MALAYSIA_REGIONS[normalized] ??
    "Unknown Malaysian State";
}

export function analyticsCity(
  value: string | null | undefined
): string {
  if (!value) return "Unknown City";

  const city = value.trim();

  return city.length > 0 && city.length <= 100
    ? city
    : "Unknown City";
}

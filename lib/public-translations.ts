export type PublicLanguage = "en" | "ms";

export const PUBLIC_TRANSLATIONS = {
  en: {
    vehicleInventory: "Vehicle Inventory",
    browseVehicles: "Browse our available vehicles.",
    viewDetails: "View Details",
    contactOffer: "Contact For Best Offer",
    sold: "SOLD",
    delivered: "DELIVERED",
    reserved: "RESERVED",
    available: "AVAILABLE",
    year: "Year",
    mileage: "Mileage",
    hidden: "Hidden",
    notAvailable: "N/A",
    featuredVehicles: "Featured Vehicles",
    browseInventory: "Browse Inventory",
    premiumVehicles: "Premium Pre-Owned Vehicles",
    loading: "Loading vehicles..."
  },

  ms: {
    vehicleInventory: "Inventori Kenderaan",
    browseVehicles: "Lihat kenderaan yang tersedia.",
    viewDetails: "Lihat Butiran",
    contactOffer: "Hubungi Kami Untuk Tawaran Terbaik",
    sold: "TERJUAL",
    delivered: "TELAH DISERAHKAN",
    reserved: "DITEMPAH",
    available: "TERSEDIA",
    year: "Tahun",
    mileage: "Perbatuan",
    hidden: "Disembunyikan",
    notAvailable: "Tiada Maklumat",
    featuredVehicles: "Kenderaan Pilihan",
    browseInventory: "Lihat Inventori",
    premiumVehicles: "Kenderaan Terpakai Premium",
    loading: "Memuatkan kenderaan..."
  }
} as const;

export function publicText(
  language: string | null | undefined
) {
  return language === "ms"
    ? PUBLIC_TRANSLATIONS.ms
    : PUBLIC_TRANSLATIONS.en;
}

export function publicVehicleStatus(
  status: string | null | undefined,
  language: string | null | undefined
) {
  const text = publicText(language);

  switch (status?.toUpperCase()) {
    case "SOLD":
      return text.sold;

    case "DELIVERED":
      return text.delivered;

    case "RESERVED":
      return text.reserved;

    case "AVAILABLE":
      return text.available;

    default:
      return status || "";
  }
}

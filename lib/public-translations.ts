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

export const PUBLIC_PAGE_TEXT = {
  en: {
    stockNo: "Stock No",
    plate: "Plate",
    engine: "Engine",
    transmission: "Transmission",
    fuel: "Fuel",
    insurance: "Insurance",
    roadTax: "Road Tax",
    puspakom: "PUSPAKOM",
    loadingDetails: "Loading vehicle details...",
    bookDrive: "Book a Test Drive",
    secureBooking: "Continue to Secure Booking",
    bookingDescription:
      "Complete the secure Malaysian test-drive application, including driving licence details and consent.",
    aboutTitle: "About Wangsa Auto Trading 王勝車行",
    aboutIntro:
      "Wangsa Auto Trading is a Batu Pahat based dealership with over 40 years of experience in vehicle sales and customer service.",
    aboutServices:
      "We assist customers with vehicle sourcing, financing applications, insurance arrangements, trade-ins, ownership transfers, inspections and test drives.",
    services: [
      "New & Used Vehicle Sales",
      "Financing Assistance",
      "Insurance Assistance",
      "Trade-In Evaluations",
      "PUSPAKOM Assistance",
      "JPJ Ownership Transfer"
    ],
    contactTitle: "Contact Wangsa Auto Trading",
    office: "Office",
    address: "Address",
    openMaps: "Open In Google Maps",
    fullName: "Full Name",
    phone: "Phone Number",
    preferredDate: "Preferred Date",
    vehicle: "Vehicle",
    selectVehicle: "Select Vehicle",
    loadingVehicles: "Loading vehicles...",
    identityType: "Identification Type",
    mykadNumber: "MyKad Number",
    passportNumber: "Passport Number",
    licenceNumber: "Driving Licence Number",
    licenceClass: "Driving Licence Class",
    licenceExpiry: "Driving Licence Expiry",
    submitting: "Submitting...",
    submitDrive: "Submit Test Drive Application",
    loadingDrive: "Loading test drive application...",
    applicationSubmitted: "Application submitted successfully. Reference:",
    selectAvailable: "Select an available public vehicle.",
    consent:
      "I consent to Wangsa Auto Trading processing my submitted information to arrange and assess this test-drive request. I understand that identification details are checked for format only, not independently verified against government records.",
    identityNotice:
      "Malaysian identity and driving licence details are validated before submission. Only the final four characters of each identification number are retained.",
    availableVehiclesError:
      "No vehicles currently available for online booking.",
    loadVehiclesError: "Unable to load available vehicles.",
    submissionFailed: "Submission failed.",
    unableSubmit: "Unable to submit application."
  },
  ms: {
    stockNo: "No. Stok",
    plate: "No. Pendaftaran",
    engine: "Enjin",
    transmission: "Transmisi",
    fuel: "Bahan Api",
    insurance: "Insurans",
    roadTax: "Cukai Jalan",
    puspakom: "PUSPAKOM",
    loadingDetails: "Memuatkan butiran kenderaan...",
    bookDrive: "Tempah Pandu Uji",
    secureBooking: "Teruskan Tempahan Selamat",
    bookingDescription:
      "Lengkapkan permohonan pandu uji dengan maklumat lesen memandu dan persetujuan pemprosesan data.",
    aboutTitle: "Mengenai Wangsa Auto Trading 王勝車行",
    aboutIntro:
      "Wangsa Auto Trading ialah pengedar kenderaan di Batu Pahat dengan pengalaman lebih 40 tahun dalam jualan kenderaan dan perkhidmatan pelanggan.",
    aboutServices:
      "Kami membantu pelanggan mendapatkan kenderaan, memohon pembiayaan, mengurus insurans, tukar beli, pindah milik, pemeriksaan dan pandu uji.",
    services: [
      "Jualan Kenderaan Baharu & Terpakai",
      "Bantuan Pembiayaan",
      "Bantuan Insurans",
      "Penilaian Tukar Beli",
      "Bantuan PUSPAKOM",
      "Pindah Milik JPJ"
    ],
    contactTitle: "Hubungi Wangsa Auto Trading",
    office: "Pejabat",
    address: "Alamat",
    openMaps: "Buka Dalam Google Maps",
    fullName: "Nama Penuh",
    phone: "Nombor Telefon",
    preferredDate: "Tarikh Pilihan",
    vehicle: "Kenderaan",
    selectVehicle: "Pilih Kenderaan",
    loadingVehicles: "Memuatkan kenderaan...",
    identityType: "Jenis Pengenalan",
    mykadNumber: "Nombor MyKad",
    passportNumber: "Nombor Pasport",
    licenceNumber: "Nombor Lesen Memandu",
    licenceClass: "Kelas Lesen Memandu",
    licenceExpiry: "Tarikh Tamat Lesen Memandu",
    submitting: "Sedang Menghantar...",
    submitDrive: "Hantar Permohonan Pandu Uji",
    loadingDrive: "Memuatkan permohonan pandu uji...",
    applicationSubmitted: "Permohonan berjaya dihantar. Rujukan:",
    selectAvailable: "Sila pilih kenderaan yang tersedia.",
    consent:
      "Saya bersetuju Wangsa Auto Trading memproses maklumat yang dihantar untuk mengatur dan menilai permohonan pandu uji ini. Saya faham maklumat pengenalan hanya disemak dari segi format dan tidak disahkan secara bebas dengan rekod kerajaan.",
    identityNotice:
      "Maklumat pengenalan Malaysia dan lesen memandu disemak sebelum dihantar. Hanya empat aksara terakhir nombor pengenalan disimpan.",
    availableVehiclesError:
      "Tiada kenderaan tersedia untuk tempahan dalam talian.",
    loadVehiclesError: "Tidak dapat memuatkan kenderaan.",
    submissionFailed: "Penghantaran gagal.",
    unableSubmit: "Tidak dapat menghantar permohonan."
  }
} as const;

export function publicPageText(language: string | null | undefined) {
  return language === "ms"
    ? PUBLIC_PAGE_TEXT.ms
    : PUBLIC_PAGE_TEXT.en;
}

export const CUSTOMER_TEXT = {
  en: {
    dealerInformation: "Dealer Information",
    business: "Business",
    office: "Office",
    mobile: "Mobile",
    email: "Email",
    address: "Address",
    experience: "Experience",
    experienceValue: "Over 40 years in the automotive industry",
    contactUs: "Contact Us",
    fullName: "Full Name",
    phoneNumber: "Phone Number",
    message: "Message",
    sendEnquiry: "Send Enquiry",
    sending: "Sending...",
    enterRequired: "Enter Name & Phone Number",
    enquirySuccess: "Enquiry submitted successfully.",
    enquiryError: "Unable to submit enquiry.",
    visitUs: "Visit Wangsa Auto Trading",
    businessHours: "Business Hours",
    weekdays: "Monday - Saturday: 9:00 AM - 6:00 PM",
    sunday: "Sunday: By Appointment",
    copyright: "All rights reserved.",
    whyChoose: "Why Choose Wangsa Auto Trading",
    yearsExperience: "Over 40 Years of Experience",
    financingInsurance: "Financing & Insurance",
    tradeIn: "Trade-In Accepted"
  },
  ms: {
    dealerInformation: "Maklumat Pengedar",
    business: "Perniagaan",
    office: "Pejabat",
    mobile: "Telefon Bimbit",
    email: "E-mel",
    address: "Alamat",
    experience: "Pengalaman",
    experienceValue: "Lebih 40 tahun dalam industri automotif",
    contactUs: "Hubungi Kami",
    fullName: "Nama Penuh",
    phoneNumber: "Nombor Telefon",
    message: "Mesej",
    sendEnquiry: "Hantar Pertanyaan",
    sending: "Sedang Menghantar...",
    enterRequired: "Masukkan Nama & Nombor Telefon",
    enquirySuccess: "Pertanyaan berjaya dihantar.",
    enquiryError: "Tidak dapat menghantar pertanyaan.",
    visitUs: "Lawati Wangsa Auto Trading",
    businessHours: "Waktu Operasi",
    weekdays: "Isnin - Sabtu: 9:00 Pagi - 6:00 Petang",
    sunday: "Ahad: Dengan Temu Janji",
    copyright: "Hak cipta terpelihara.",
    whyChoose: "Mengapa Pilih Wangsa Auto Trading",
    yearsExperience: "Lebih 40 Tahun Pengalaman",
    financingInsurance: "Pembiayaan & Insurans",
    tradeIn: "Tukar Beli Diterima"
  }
} as const;

export function customerText(language: string | null | undefined) {
  return language === "ms"
    ? CUSTOMER_TEXT.ms
    : CUSTOMER_TEXT.en;
}

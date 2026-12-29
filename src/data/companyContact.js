/** Shared office & contact details (footer, brochure, etc.) */
export const COMPANY_CONTACT = {
  legalName: "Liberia Libra Incorporated",
  tagline: "Driving Productivity & Innovation",
  addressLine1: "Adjacent Aminata Filling Station, Caldwell Road, Monrovia",
  addressLine2: "Liberia",
  email: "liberialibrainc@gmail.com",
  phoneDisplay: "+231 777 000 031 / +231 888 716 659",
  hoursDisplay: "Mon–Fri 8:00–17:00 · Sat 9:00–14:00",
  /** Aminata Filling Station, Caldwell Road — landmark next to the office. */
  mapLat: 6.379202,
  mapLng: -10.769832,
  mapQuery:
    "Liberia Libra Incorporated, Adjacent Aminata Filling Station, Caldwell Road, Monrovia, Liberia",
  phones: [
    {
      display: "+231 777 000 031",
      e164: "+231777000031",
      whatsapp: "231777000031",
    },
    {
      display: "+231 888 716 659",
      e164: "+231888716659",
    },
  ],
  /** File in /public */
  logoFile: "libra-logo.png",
};

export const PRIMARY_PHONE = COMPANY_CONTACT.phones[0];

export const MAP_EMBED_URL = `https://www.google.com/maps?q=${COMPANY_CONTACT.mapLat},${COMPANY_CONTACT.mapLng}&z=17&output=embed`;

export const MAP_LINK_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  COMPANY_CONTACT.mapQuery
)}`;

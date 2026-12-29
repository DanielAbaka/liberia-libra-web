/**
 * Organizations Liberia Libra has delivered work for—paid engagements or volunteer
 * projects. Use `placeholder: true` for open slots; replace with real entries when ready.
 * Optional `url` turns the card into a link.
 * `category` is ICT, Media, or DTP and is used by the Portfolio filters.
 *
 * @typedef {{ id: string, placeholder?: true } | { id: string, name: string, role: string, category: "ICT" | "Media" | "DTP", url?: string }} PartnerRow
 * @type {PartnerRow[]}
 */
export const PARTNERS = [
  {
    id: "orange-liberia",
    name: "Orange Liberia",
    category: "Media",
    role: "Live media coverage—events, campaigns, and on-site activations.",
  },
  {
    id: "orange-money-liberia",
    name: "Orange Money Liberia",
    category: "Media",
    role: "Live media coverage—product storytelling, field promos, and activations.",
  },
  {
    id: "edtel-events",
    name: "Edtel Events",
    category: "Media",
    role: "Live media coverage—events, campaigns, and on-site activations.",
  },
];

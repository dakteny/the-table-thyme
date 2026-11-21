// Restaurant contact details and ordering rules. Placeholders until the owner supplies real ones.
export const RESTAURANT = {
  name: "Dak Restaurant",
  city: "Juba, South Sudan",
  address: "Ministries Road, near Juba Town, Juba",
  phoneDisplay: "+211 920 000 000",
  // International format, digits only — used for the WhatsApp order link.
  whatsappNumber: "211920000000",
  hours: [
    { days: "Monday – Thursday", time: "11:00 – 22:00" },
    { days: "Friday – Saturday", time: "11:00 – 23:30" },
    { days: "Sunday", time: "12:00 – 21:00" },
  ],
} as const;

// Flat delivery fee in SSP; pickup is free.
export const DELIVERY_FEE_SSP = 5000;

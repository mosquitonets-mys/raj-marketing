// Central business configuration. Confirm contact details before publishing.
window.RM_CONFIG = {
  business: {
    name: "Raj Marketing Mysore",
    tagline: "Premium Mosquito Nets for Windows and Doors",
    phone: "",
    whatsapp: "TODO_CONFIRM_WHATSAPP", // digits only, including country code
    email: "",
    address:
      "#368, 1st Floor, 4th Shop, STS Complex, Nimishabha Layout, Kuvempu Nagar, Mysore – 570023, Karnataka, India",
    serviceAreas: [
      "Mysore",
      "Mandya",
      "Chamrajnagar",
      "Gundlpet",
      "HD Kote",
      "Kollegala",
    ],
  },
  // Add only confirmed customer selling prices, in INR per sq.ft.
  // Example: pricing: { velcro: 70, aluminium: 200 }
  pricing: {},
  measurement: {
    minWidthInches: 24,
    minWidthFeet: 2,
  },
  // Set to "" for domain-root hosting. For GitHub Pages project hosting,
  // set to "/raj-marketing" (no trailing slash).
  basePath: "/raj-marketing",
};

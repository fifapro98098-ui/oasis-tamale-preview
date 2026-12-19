/**
 * OASIS LOUNGE BAR & RESTAURANT — ISOLATED BUSINESS & MENU DATA
 * -------------------------------------------------------------
 * Swap or update this single file to refresh 2026 menu pricing, switch from
 * demo pitch mode to live production, or re-skin for a new restaurant pitch.
 */

const RESTAURANT_DATA = {
  business: {
    wordmark: "OASIS",
    subtitle: "Lounge Bar & Restaurant",
    fullName: "Oasis Lounge Bar & Restaurant",
    greetingName: "Oasis Lounge",
    logoDark: "assets/oasis-logo-dark.webp",
    logoLight: "assets/oasis-logo-light.webp",
    logoAccent: "assets/oasis-logo-sand.webp",
    city: "Tamale",
    neighborhood: "Rice City, Gumani",
    address: "846 Rice City, Gumani, Tamale",
    currency: "GH₵",

    // SAFETY RULE FOR DEMO:
    // Keep demoMode = true while testing & pitching so test WhatsApp orders NEVER
    // fire into Oasis's real phone (+233 54 356 4353) before they sign.
    // Kept blank ("") by default so wa.me/?text=... opens WhatsApp's contact picker
    // with the formatted order without auto-targeting any phone number.
    // Add your test digits (233...) anytime, or flip demoMode to false at launch.
    demoMode: true,
    demoWhatsappNumber: "",
    liveWhatsappNumber: "233543564353",

    previewBannerText:
      "Preview Demo — Current 2026 menu prices & full drinks list will be synced before launch.",

    phones: [
      {
        label: "+233 54 356 4353",
        tel: "+233543564353",
        tag: "Main Line & Orders"
      },
      {
        label: "+233 20 984 6985",
        tel: "+233209846985",
        tag: "Reservations & Desk"
      }
    ],

    hours: {
      openHour24: 9,   // 9:00 AM
      closeHour24: 23, // 11:00 PM
      scheduleLabel: "Monday – Sunday, 9:00 AM – 11:00 PM",
      openBadgeText: "Open until 11 PM",
      closedBadgeText: "Opens 9 AM"
    },

    hero: {
      socialProof: "4.3 · 815+ Google Reviews · Rice City, Gumani",
      headline: "Tamale's Favorite Lounge & Northern Kitchen.",
      subheadline:
        "Signature charcoal-grilled guinea fowl, fiery northern shakuya, smoky jollof, chilled drinks, and air-conditioned private dining in Gumani.",
      image: "assets/hero-lounge.webp",
      primaryCta: "Order Food Now",
      secondaryCta: "Book Table / Private Dining"
    },

    fulfillment: {
      pickupLabel: "Pickup at Rice City",
      deliveryLabel: "Delivery in Tamale",
      deliveryFeeNote: "Delivery rider fee paid separately on arrival",
      landmarkPlaceholder: "Search Tamale area or landmark (e.g. Kalpohin, UDS, Kanvili...)"
    },

    reservations: {
      headline: "Private Dining & Table Reservations",
      description:
        "Host corporate lunches, birthday dinners, NGO team gatherings, or happy hour groups in our air-conditioned Private Dining Room or Main Lounge.",
      seatingTypes: [
        {
          label: "Main Lounge",
          note: "Signature seating, bar service & evening ambiance"
        },
        {
          label: "Private Dining Room",
          note: "Air-conditioned VIP room for corporate & birthday groups"
        },
        {
          label: "Happy Hour / Group",
          note: "Reserved group tables for cocktails & sharing platters"
        }
      ]
    },

    map: {
      embedUrl:
        "https://maps.google.com/maps?q=Oasis%20Lounge%20Bar%20and%20Restaurant%20846%20Rice%20City%20Gumani%20Tamale&t=&z=15&ie=UTF8&iwloc=&output=embed",
      directionsUrl:
        "https://www.google.com/maps/dir/?api=1&destination=Oasis+Lounge+Bar+%26+Restaurant,+846+Rice+City,+Gumani,+Tamale"
    }
  },

  deliveryAreas: [
    { area: "Rice City, Gumani", landmark: "Near Ecobank / Oasis Lounge", zone: "Gumani" },
    { area: "Kanvili", landmark: "Near NOBISCO / Kanvili Kpawmo Rd", zone: "Kanvili" },
    { area: "Kalpohin Estate", landmark: "Near Total Filling Station", zone: "Kalpohin" },
    { area: "Russian Bungalows", landmark: "Near Regional Coordinating Council", zone: "Central" },
    { area: "Education Ridge", landmark: "Near TAMASCO / Ridge Junction", zone: "Ridge" },
    { area: "Tamale Teaching Hospital (TTH)", landmark: "Hospital Rd / Main Gate", zone: "TTH" },
    { area: "UDS Dungu Campus", landmark: "UDS Main Gate / Hostels", zone: "Dungu" },
    { area: "UDS City Campus", landmark: "Near Choggu Roundabout", zone: "Choggu" },
    { area: "Tamale Technical University (TaTU)", landmark: "TaTU Main Gate / Education Ridge", zone: "TaTU" },
    { area: "Jisonayili", landmark: "Near Jisonayili Rd / Mosque", zone: "Jisonayili" },
    { area: "Choggu", landmark: "Choggu Hilltop / Roundabout", zone: "Choggu" },
    { area: "Sagnarigu", landmark: "Sagnarigu Municipal / Kukoo", zone: "Sagnarigu" },
    { area: "Tamale Central / Jubilee Park", landmark: "Near Melcom / Central Market", zone: "Central" },
    { area: "Lamashegu", landmark: "Near Lamashegu Market / Junction", zone: "Lamashegu" },
    { area: "Vittin", landmark: "Near Vittin Estates / Yendi Rd", zone: "Vittin" },
    { area: "Sakasaka", landmark: "Near Sakasaka Quarters / Central", zone: "Sakasaka" },
    { area: "Kukuo", landmark: "Near Kukuo Market / Hospital Rd", zone: "Kukuo" },
    { area: "Nyohini", landmark: "Near Nyohini Roundabout / Stadium Rd", zone: "Nyohini" },
    { area: "Alhaji Aliu Mahama Sports Stadium", landmark: "Stadium Main Gate / Kaladan", zone: "Kaladan" },
    { area: "Airport Residential Area", landmark: "Near Tamale International Airport", zone: "Airport" },
    { area: "Fuo", landmark: "Near Fuo / Salaga Road", zone: "Fuo" },
    { area: "Zogbeli", landmark: "Near Zogbeli Junction / Central", zone: "Zogbeli" },
    { area: "Changli", landmark: "Near Changli / Aboabo Rd", zone: "Changli" },
    { area: "Aboabo", landmark: "Near Aboabo Market / Central", zone: "Aboabo" },
    { area: "Tishigu", landmark: "Near Tishigu / Dakpema Palace", zone: "Tishigu" },
    { area: "Gbalahi", landmark: "Near Gbalahi / Airport Rd", zone: "Gbalahi" },
    { area: "Wurishe", landmark: "Near Wurishe / Hospital Rd", zone: "Wurishe" },
    { area: "Radach Lodge & Conference Centre", landmark: "Lamakara / Bolga Rd", zone: "Lamakara" },
    { area: "Mariam Hotel / Modern City Area", landmark: "Hospital Rd / Kaladan", zone: "Central" },
    { area: "Gariba Lodge Area", landmark: "Near Bolga Road / Kanvili", zone: "Kanvili" }
  ],

  categories: [
    { id: "all", label: "All Dishes" },
    { id: "starters-grill", label: "Starters & Grill" },
    { id: "northern-mains", label: "Northern & Signature Mains" },
    { id: "fish-noodles", label: "Fish & Noodles" }
  ],

  menuItems: [
    // 1. STARTERS & GRILL
    {
      id: "kelewele",
      category: "starters-grill",
      name: "Kelewele",
      description:
        "Ripe plantain cubes marinated in fresh ginger, cloves, and chili, fried golden and crisp.",
      price: 35,
      image: "assets/kelewele.webp",
      badge: "Popular Starter"
    },
    {
      id: "oasis-beef-samosa",
      category: "starters-grill",
      name: "Oasis Beef Samosa",
      description:
        "Crisp hand-folded pastry triangles stuffed with spiced minced beef and herbs, served with house pepper dip.",
      price: 55,
      image: "assets/samosa-rolls.webp"
    },
    {
      id: "beef-spring-rolls",
      category: "starters-grill",
      name: "Beef Spring Rolls",
      description:
        "Crunchy golden spring rolls filled with seasoned shredded beef and julienned garden vegetables.",
      price: 55,
      image: "assets/beef-spring-rolls.webp"
    },
    {
      id: "chicken-beef-kebab",
      category: "starters-grill",
      name: "Chicken/Beef Kebab",
      description:
        "Charcoal-grilled skewers dusted in aromatic northern suya spice and served with crisp red onion rings.",
      image: "assets/kelewele-kebab.webp",
      variants: [
        { id: "chicken", label: "Chicken", price: 68 },
        { id: "beef", label: "Beef", price: 68 }
      ]
    },
    {
      id: "chicken-shawarma",
      category: "starters-grill",
      name: "Chicken Shawarma",
      description:
        "Toasted flatbread wrap loaded with flame-roasted spiced chicken, crunchy slaw, and creamy garlic sauce.",
      price: 70,
      image: "assets/chicken-shawarma.webp",
      badge: "Fast Favorite"
    },
    {
      id: "prawn-kebab",
      category: "starters-grill",
      name: "Prawn Kebab",
      description:
        "Jumbo tiger prawn skewers flame-seared over charcoal with garlic-chili herb butter and fresh lime.",
      price: 110,
      image: "assets/prawn-kebab.webp"
    },

    // 2. NORTHERN & SIGNATURE MAINS
    {
      id: "guinea-fowl-mba-lawyer",
      category: "northern-mains",
      name: "Guinea Fowl – Mba Lawyer Style (Full)",
      description:
        "Whole local guinea fowl slow-seasoned and charcoal-roasted in our signature Mba Lawyer northern spice rub.",
      price: 155,
      image: "assets/guinea-fowl-mba-lawyer.webp",
      badge: "Northern Classic"
    },
    {
      id: "guinea-fowl-shakuya",
      category: "northern-mains",
      name: "Guinea Fowl Shakuya",
      description:
        "Charcoal-grilled local guinea fowl tossed in fiery northern ginger-pepper shakuya sauce and fresh sliced onions.",
      image: "assets/guinea-fowl-shakuya.webp",
      badge: "House Signature",
      variants: [
        { id: "full", label: "Full", price: 170 },
        { id: "half", label: "Half", price: 98 }
      ]
    },
    {
      id: "chicken-shakuya",
      category: "northern-mains",
      name: "Chicken Shakuya",
      description:
        "Succulent grilled chicken glazed in Oasis's bold northern ginger, chili, and aromatic spice shakuya reduction.",
      image: "assets/chicken-shakuya.webp",
      variants: [
        { id: "full", label: "Full", price: 170 },
        { id: "half", label: "Half", price: 98 }
      ]
    },
    {
      id: "oasis-special-jollof",
      category: "northern-mains",
      name: "Oasis Special Jollof",
      description:
        "Smoky party-style Ghanaian jollof rice served with flame-grilled spiced protein, sweet plantain, and dark shito.",
      price: 86,
      image: "assets/special-jollof.webp",
      badge: "Top Seller"
    },
    {
      id: "boiled-yam-alefu-palava",
      category: "northern-mains",
      name: "Boiled Yam & Alefu Palava Sauce",
      description:
        "Tender boiled Pona yam slices paired with rich northern alefu leafy greens simmered with toasted melon seeds.",
      price: 75,
      image: "assets/yam-palava.webp"
    },
    {
      id: "beef-steak-mash-chips",
      category: "northern-mains",
      name: "Beef Steak with Mash/Chips",
      description:
        "Pan-seared tenderloin steak finished with savory peppercorn jus and your choice of crispy chips or creamy mash.",
      image: "assets/beef-steak.webp",
      variants: [
        { id: "chips", label: "Chips", price: 110 },
        { id: "mash", label: "Mash", price: 110 }
      ]
    },

    // 3. FISH & NOODLES
    {
      id: "banku-and-tilapia",
      category: "fish-noodles",
      name: "Banku & Tilapia",
      description:
        "Whole charcoal-grilled tilapia scored with herbs, served alongside soft banku, hot red & green pepper, and fresh onions.",
      image: "assets/banku-tilapia.webp",
      badge: "Grill Favorite",
      variants: [
        { id: "small", label: "Small", price: 82 },
        { id: "med", label: "Med", price: 98 },
        { id: "large", label: "Large", price: 105 }
      ]
    },
    {
      id: "fish-shakuya",
      category: "fish-noodles",
      name: "Fish Shakuya",
      description:
        "Crisp seared fish fillets coated in Oasis's fiery northern shakuya ginger-pepper glaze and fresh onion rings.",
      price: 105,
      image: "assets/fish-shakuya.webp"
    },
    {
      id: "oasis-special-noodles",
      category: "fish-noodles",
      name: "Oasis Special Noodles",
      description:
        "Wok-seared stir-fry noodles tossed with tender chicken, spiced beef strips, crisp bell peppers, and spring onions.",
      price: 98,
      image: "assets/special-noodles.webp"
    },
    {
      id: "prawn-noodles",
      category: "fish-noodles",
      name: "Prawn Noodles",
      description:
        "Savory high-heat wok noodles loaded with succulent seared tiger prawns, scallions, and sesame-chili aromatics.",
      price: 120,
      image: "assets/prawn-noodles.webp",
      badge: "Chef's Pick"
    }
  ]
};

window.RESTAURANT_DATA = RESTAURANT_DATA;

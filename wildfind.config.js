// Everything you are most likely to change, in one place. Restart the app after editing it.
// CUSTOMIZING.md explains each part. Keys and passwords don't belong here, they go in .env.
export const config = {
  // The name of the app: next to the logo, in the browser tab and in messages.
  name: "WILDFind",
  // The huge letters behind the pages. Two short parts look best.
  wordmark: ["WILD", "FIND"],

  // Pictures in the public folder. Replace the files, or point these at your own.
  logo: "/branding/logo.svg",
  background: "/branding/background.svg",

  landing: {
    lead: "LOST & FOUND:",
    welcome: "Welcome!",
    description:
      "Lost something? You're in the right place! Our lost and found service helps connect lost items with their rightful owners.",
  },

  // Any CSS colour works. White text is shown on the three primary ones, so keep those dark.
  colors: {
    primary: "#702121", // Titles, buttons and panels
    primaryStrong: "#900b09", // Icons and highlights
    primaryBright: "#b10808", // The light end of colour fades
    accent: "#d6a30b", // The app's name on the first page, badges
    accentWarm: "#eb8f0f", // Header, wave and charts
    surface: "#f1eaea", // Cards on the dashboard
  },

  // Shown on the contact page. Leave one empty ("") to hide it.
  contact: {
    address: "123 Example Street, Your City",
    phone: "000-000-0000",
    hours: "Mon-Sat, 8:00 AM - 5:00 PM",
    email: "lostandfound@example.com",
    // Full links, such as "https://www.facebook.com/your-page".
    facebook: "",
    twitter: "",
    linkedin: "",
  },

  // Items store the name of their category, so renaming one doesn't change items already saved.
  categories: [
    { name: "Electronics", emoji: "📱" },
    { name: "Clothing & Wearables", emoji: "👕" },
    { name: "Bags & Containers", emoji: "🎒" },
    { name: "Documents & ID's", emoji: "🪪" },
    { name: "Sports & Fitness Gear", emoji: "🏀" },
    { name: "Medical Items", emoji: "💊" },
    { name: "Personal Accessories", emoji: "⌚" },
    { name: "Household Items", emoji: "🏠" },
    { name: "Miscellaneous", emoji: "📦" },
  ],

  // What people type on the request form. Each # is a digit and the rest is filled in for them.
  // An empty format ("") accepts anything.
  idNumber: { label: "School ID", format: "##-####-###" },
  phoneNumber: { label: "Phone Number", format: "63##########" },
};

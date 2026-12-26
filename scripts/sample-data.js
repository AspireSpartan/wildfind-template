// Fills the app with made-up items, requests and messages, so there is something to look at.
// "npm run sample-data -- --remove" takes them out again.
import { openDatabase } from "../server/database.js";
import { CATEGORY_NAMES } from "../src/constants/categories.js";
import { config } from "../wildfind.config.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const PREFIX = "sample-"; // How the made-up records are recognised

const daysAgo = (days) => new Date(Date.now() - days * DAY_MS);
const withDigits = (format, seed) => {
  let next = seed;
  return (format || "########").replace(/#/g, () => String((next += 3) % 10));
};

// [name, category, place, days ago, description, what happened to a request for it if there is one]
const ITEMS = [
  ["Black smartphone", "Electronics", "Library", 1, "Cracked corner, blue case"],
  ["Wireless earbuds", "Electronics", "Cafeteria", 6, "White case with a star sticker", "APPROVED"],
  ["Grey hoodie", "Clothing & Wearables", "Gym", 2, "Size M, small paint stain on the sleeve"],
  ["Canvas tote bag", "Bags & Containers", "Main entrance", 3, "Has a notebook inside", "PENDING"],
  ["Student ID card", "Documents & ID's", "Computer lab", 4, "In a clear plastic holder", "APPROVED"],
  ["Badminton racket", "Sports & Fitness Gear", "Covered court", 5, "Red grip, one loose string"],
  ["Inhaler", "Medical Items", "Clinic hallway", 1, "Blue, with a name label", "PENDING"],
  ["Silver bracelet", "Personal Accessories", "Rest room, 2nd floor", 7, "Small heart charm", "DENIED"],
  ["Steel water bottle", "Household Items", "Room 204", 2, "Dented near the bottom"],
  ["Umbrella", "Miscellaneous", "Bus stop", 3, "Green with a wooden handle", "PENDING"],
];
const PEOPLE = ["Alex Sample", "Sam Example", "Jo Placeholder"];

const itemRecords = ITEMS.map(([title, category, location, days, description, status], i) => ({
  id: `${PREFIX}item-${i}`,
  title,
  // A category you removed is replaced by your last one.
  category: CATEGORY_NAMES.includes(category) ? category : CATEGORY_NAMES.at(-1),
  dateFound: daysAgo(days).toISOString().slice(0, 10),
  location,
  description,
  finderName: PEOPLE[i % PEOPLE.length],
  finderSchoolId: withDigits(config.idNumber.format, i),
  status: status === "APPROVED" ? "CLAIMED" : "UNCLAIMED",
  createdAt: daysAgo(days),
}));

const requestRecords = ITEMS.flatMap(([title, , , days, , status], i) => {
  if (!status) return [];
  const name = PEOPLE[(i + 1) % PEOPLE.length];
  const askedAt = daysAgo(days - 0.5);
  return {
    id: `${PREFIX}request-${i}`,
    itemId: `${PREFIX}item-${i}`,
    name,
    schoolId: withDigits(config.idNumber.format, i + 5),
    email: `${name.split(" ")[0].toLowerCase()}@example.com`,
    phone: withDigits(config.phoneNumber.format, i),
    description: `I think this ${title.toLowerCase()} is mine.`,
    status,
    createdAt: askedAt,
    closedAt: status === "PENDING" ? null : askedAt,
  };
});

const messageRecords = [
  {
    id: `${PREFIX}message-0`,
    name: PEOPLE[0],
    email: "alex@example.com",
    subject: "Opening hours",
    message: "Are you open on Saturday? I would like to pick up my bag.",
  },
];

const { prisma, close } = await openDatabase();
try {
  const isSample = { id: { startsWith: PREFIX } };
  // Starts by removing them, so running this twice doesn't add anything twice.
  await prisma.$transaction([
    prisma.request.deleteMany({ where: { item: isSample } }),
    prisma.item.deleteMany({ where: isSample }),
    prisma.contactMessage.deleteMany({ where: isSample }),
  ]);
  if (process.argv.includes("--remove")) {
    console.log("The sample data is gone. Everything else is still there.");
  } else {
    await prisma.$transaction([
      prisma.item.createMany({ data: itemRecords }),
      prisma.request.createMany({ data: requestRecords }),
      prisma.contactMessage.createMany({ data: messageRecords }),
    ]);
    console.log(
      `Added ${itemRecords.length} items, ${requestRecords.length} requests and ${messageRecords.length} message.\nTo remove them: npm run sample-data -- --remove`
    );
  }
} finally {
  await close();
}

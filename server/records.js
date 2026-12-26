import { STATUS } from "../src/constants/status.js";

const photoUrl = (name) => (name ? `/api/photos/${name}` : "");

const itemFields = (item) => ({
  title: item.title,
  category: item.category,
  date: item.dateFound,
  location: item.location,
});

// The only item details anyone can see without signing in. Never add names, school IDs,
// descriptions or photos here.
export const toPublicItem = (item) => ({
  id: item.id,
  ...itemFields(item),
  timestamp: item.createdAt,
});
export const PUBLIC_ITEM_FIELDS = {
  id: true,
  title: true,
  category: true,
  dateFound: true,
  location: true,
  createdAt: true,
};

// Items and requests share one shape, so the admin pages, search and export can show either.
export const toItemRecord = (item) => ({
  ...toPublicItem(item),
  description: item.description,
  image: photoUrl(item.photo),
  status: STATUS.unclaimed,
  personName: item.finderName,
  schoolId: item.finderSchoolId,
  phone: "",
  email: "",
});

// A denied request leaves its item unclaimed, and that is how the history shows it.
const REQUEST_STATUS = {
  PENDING: STATUS.pending,
  APPROVED: STATUS.claimed,
  DENIED: STATUS.unclaimed,
};

// Expects the request together with its item. "item" is what the finder reported, so an admin
// can compare it with what the visitor wrote.
export const toRequestRecord = (request) => ({
  id: request.id,
  ...itemFields(request.item),
  description: request.description,
  image: photoUrl(request.photo),
  status: REQUEST_STATUS[request.status],
  timestamp: request.closedAt || request.createdAt,
  personName: request.name,
  schoolId: request.schoolId,
  phone: request.phone,
  email: request.email,
  item: {
    description: request.item.description,
    image: photoUrl(request.item.photo),
    personName: request.item.finderName,
    schoolId: request.item.finderSchoolId,
    isReleased: request.item.status === "CLAIMED",
  },
});

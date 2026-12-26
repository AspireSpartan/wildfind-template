import { postForm, postJson } from "./api";

// Sends a visitor's request to get an item back, with their photo if there is one.
export const submitRequest = (item, details, photo) =>
  postForm("/requests", { ...details, itemId: item.id }, photo);

export const denyRequest = (request) => postJson(`/requests/${request.id}/deny`);

// Fails when the item was already released to someone else.
export const approveRequest = (request) => postJson(`/requests/${request.id}/approve`);

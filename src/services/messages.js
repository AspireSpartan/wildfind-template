import { postJson, remove } from "./api";

// Saves a message from the contact page. Admins read them in the Messages section.
export const sendMessage = (message) => postJson("/messages", message);

export const deleteMessage = (id) => remove(`/messages/${id}`);

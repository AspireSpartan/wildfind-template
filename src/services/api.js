// Everything the app asks the server goes through here.
import { config } from "../../wildfind.config.js";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Told when something was saved, so open lists can refresh, and when the session has ended.
export const apiEvents = new EventTarget();

const call = async (method, path, options) => {
  const response = await fetch(`/api${path}`, { method, ...options }).catch(() => {
    throw new ApiError(0, `The server could not be reached. Is ${config.name} still running?`);
  });
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}));
    if (response.status === 401) apiEvents.dispatchEvent(new Event("signed-out"));
    throw new ApiError(response.status, error || "Something went wrong. Please try again.");
  }
  if (method !== "GET") apiEvents.dispatchEvent(new Event("saved"));
  return response;
};

export const getJson = async (path) => (await call("GET", path)).json();

export const postJson = (path, data = {}) =>
  call("POST", path, {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

// Sends the fields of a form, with its photo if there is one.
export const postForm = (path, fields, photo) => {
  const body = new FormData();
  Object.entries(fields).forEach(([name, value]) => body.append(name, value));
  if (photo) body.append("photo", photo);
  return call("POST", path, { body });
};

export const remove = (path) => call("DELETE", path);

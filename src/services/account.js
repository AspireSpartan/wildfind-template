import { getJson, postJson } from "./api";

// Fails when nobody is signed in. The server checks this again for everything an admin does.
export const getAdmin = () => getJson("/me");

export const signIn = (email, password) => postJson("/login", { email, password });
export const signOut = () => postJson("/logout");

// Needs the current password, and signs this admin out in other browsers.
export const changePassword = (current, password) => postJson("/password", { current, password });

export const requestPasswordReset = (email) => postJson("/password-reset", { email });

// "token" comes from the reset link.
export const resetPassword = (token, password) =>
  postJson("/password-reset/confirm", { token, password });

import { fetchJson, clearCsrfToken } from "./apiClient.js";

export const login = async (email, password, rememberMe = false) => {
  return fetchJson("/session", {
    method: "POST",
    body: JSON.stringify({ email, password, remember_me: rememberMe }),
  });
};

export const signup = async (userPayload) => {
  return fetchJson("/users", {
    method: "POST",
    body: JSON.stringify({ user: userPayload }),
  });
};

export const logout = async () => {
  await fetchJson("/session", {
    method: "DELETE",
  });
  clearCsrfToken();
};

export const updateCurrentUser = async (userPayload) => {
  return fetchJson("/user", {
    method: "PATCH",
    body: JSON.stringify({ user: userPayload }),
  });
};

export const fetchCurrentUser = async () => {
  return fetchJson("/session", {
    method: "GET",
  });
};

export const requestPasswordReset = async (email, password, passwordConfirmation) => {
  return fetchJson("/password_resets", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      password_confirmation: passwordConfirmation,
    }),
  });
};

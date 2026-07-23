const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";

const parseJson = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (response.ok) {
    return data;
  }

  const formatErrors = (errors) => {
    if (Array.isArray(errors)) {
      return errors.join("; ");
    }

    if (errors && typeof errors === "object") {
      return Object.entries(errors)
        .map(([field, value]) => {
          if (Array.isArray(value)) {
            return `${field}: ${value.join(", ")}`;
          }
          return `${field}: ${String(value)}`;
        })
        .join("; ");
    }

    return String(errors);
  };

  const errorMessage =
    data.error ||
    (data.errors ? formatErrors(data.errors) : response.statusText);

  throw new Error(errorMessage || "Request failed");
};

export const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/session`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return parseJson(response);
};

export const signup = async (userPayload) => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ user: userPayload }),
  });

  return parseJson(response);
};

export const logout = async () => {
  const response = await fetch(`${API_BASE_URL}/session`, {
    method: "DELETE",
    credentials: "include",
  });

  if (response.ok) {
    return;
  }

  await parseJson(response);
};

export const updateCurrentUser = async (userPayload) => {
  const response = await fetch(`${API_BASE_URL}/user`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ user: userPayload }),
  });

  return parseJson(response);
};

export const fetchCurrentUser = async () => {
  const response = await fetch(`${API_BASE_URL}/session`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return parseJson(response);
};

export const requestPasswordReset = async (
  email,
  password,
  passwordConfirmation,
) => {
  const response = await fetch(`${API_BASE_URL}/password_resets`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      password_confirmation: passwordConfirmation,
    }),
  });

  return parseJson(response);
};

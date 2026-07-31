const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";

let cachedCsrfToken = null;

const parseJson = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (response.ok) {
    return data;
  }

  if (data.error || data.errors || data.details) {
    let message = data.error || response.statusText || "Request failed";

    if (data.errors && Object.keys(data.errors).length > 0) {
      if (data.errors.name) {
        message = Array.isArray(data.errors.name)
          ? data.errors.name.join(" ")
          : String(data.errors.name);
      } else {
        const formattedErrors = Object.entries(data.errors)
          .map(([field, messages]) => {
            if (Array.isArray(messages)) {
              return `${field}: ${messages.join(", ")}`;
            }
            return `${field}: ${String(messages)}`;
          })
          .join("; ");
        message = formattedErrors || message;
      }
    } else if (
      data.details &&
      Array.isArray(data.details) &&
      data.details.length > 0
    ) {
      message = data.details.join("; ");
    } else if (response.status >= 500) {
      message = "Unable to save right now. Please try again later.";
    }

    const error = new Error(message || response.statusText || "Request failed");
    error.errors = data.errors || null;
    error.details = data.details || null;
    error.status = response.status;
    throw error;
  }

  throw new Error(response.statusText || "Request failed");
};

const fetchCsrfToken = async () => {
  if (cachedCsrfToken) {
    return cachedCsrfToken;
  }

  const response = await fetch(`${API_BASE_URL}/csrf_token`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await parseJson(response);
  cachedCsrfToken = data.csrfToken;
  return cachedCsrfToken;
};

export const fetchJson = async (path, options = {}) => {
  const method = (options.method || "GET").toUpperCase();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers["X-CSRF-Token"] = await fetchCsrfToken();
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...options,
    method,
    headers,
  });

  return parseJson(response);
};

export const fetchFormData = async (path, options = {}) => {
  const method = (options.method || "POST").toUpperCase();
  const headers = {
    ...(options.headers || {}),
  };

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers["X-CSRF-Token"] = await fetchCsrfToken();
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...options,
    method,
    headers,
  });

  return parseJson(response);
};

export const clearCsrfToken = () => {
  cachedCsrfToken = null;
};

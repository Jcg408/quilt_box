const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";

let cachedCsrfToken = null;

const parseJson = async (response, { emptyResult = null } = {}) => {
  let data = {};
  const normalizedStatus =
    response.status ??
    (() => {
      if (response.statusText === "Not Found") return 404;
      if (response.statusText === "No Content") return 204;
      return null;
    })();

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (response.ok) {
    return data ?? emptyResult;
  }

  if (
    emptyResult !== null &&
    (normalizedStatus === 404 || normalizedStatus === 204 || normalizedStatus === 205)
  ) {
    return emptyResult;
  }

  if (data.error || data.errors || data.details) {
    let message = data.error || response.statusText || "Request failed";

    if (data.errors && Object.keys(data.errors).length > 0) {
      const formattedErrors = Object.entries(data.errors)
        .map(([field, messages]) => {
          if (Array.isArray(messages)) {
            return `${field}: ${messages.join(", ")}`;
          }
          return `${field}: ${String(messages)}`;
        })
        .join("; ");
      message = formattedErrors || message;
    } else if (data.details && Array.isArray(data.details) && data.details.length > 0) {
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
  cachedCsrfToken = data?.csrfToken ?? null;
  return cachedCsrfToken;
};

export const fetchJson = async (path, options = {}) => {
  const { emptyResult, ...fetchOptions } = options;
  const method = (fetchOptions.method || "GET").toUpperCase();
  const headers = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers || {}),
  };

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers["X-CSRF-Token"] = await fetchCsrfToken();
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...fetchOptions,
    method,
    headers,
  });

  return parseJson(response, {
    emptyResult: emptyResult ?? null,
  });
};

export const fetchJsonList = async (path, options = {}) => {
  try {
    return await fetchJson(path, { ...options, emptyResult: [] });
  } catch (error) {
    const status = error?.status ?? 0;
    const message = error?.message || "";

    if (
      status === 404 ||
      status === 204 ||
      status === 205 ||
      /not found|no content/i.test(message)
    ) {
      return [];
    }

    throw error;
  }
};

export const fetchFormData = async (path, options = {}) => {
  const { emptyResult, ...fetchOptions } = options;
  const method = (fetchOptions.method || "POST").toUpperCase();
  const headers = {
    ...(fetchOptions.headers || {}),
  };

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers["X-CSRF-Token"] = await fetchCsrfToken();
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...fetchOptions,
    method,
    headers,
  });

  return parseJson(response, {
    emptyResult: emptyResult ?? null,
  });
};

export const clearCsrfToken = () => {
  cachedCsrfToken = null;
};

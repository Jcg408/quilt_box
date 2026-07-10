const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

const parseJson = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (response.ok) {
    return data;
  }

  if (data.error) {
    throw new Error(data.error);
  }

  if (data.errors) {
    const formattedErrors = Object.entries(data.errors)
      .map(([field, messages]) => {
        if (Array.isArray(messages)) {
          return `${field}: ${messages.join(", ")}`;
        }
        return `${field}: ${String(messages)}`;
      })
      .join("; ");

    throw new Error(formattedErrors);
  }

  throw new Error(response.statusText || "Request failed");
};

export const fetchImportImages = async () => {
  const response = await fetch(`${API_BASE_URL}/import_images`, {
    method: "GET",
    credentials: "include",
  });

  return parseJson(response);
};

export const createImportImage = async (formData) => {
  const response = await fetch(`${API_BASE_URL}/import_images`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  return parseJson(response);
};

export const updateImportImage = async (id, formData) => {
  const response = await fetch(`${API_BASE_URL}/import_images/${id}`, {
    method: "PUT",
    body: formData,
    credentials: "include",
  });

  return parseJson(response);
};

export const deleteImportImage = async (id) => {
  const response = await fetch(`${API_BASE_URL}/import_images/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  return parseJson(response);
};

// const API_URL = "https://service-market-api.vercel.app"
const API_URL = "http://localhost:1234";

export default async function getServices({ signal, ...filters } = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const queryParams = params.toString();

  const response = await fetch(
    `${API_URL}/services?${queryParams}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Error HTTP: ${response.status}`);
  }

  return response.json();
}

export async function getServiceById(id, { signal } = {}) {
  const response = await fetch(
    `${API_URL}/services/${encodeURIComponent(id)}`,
    { signal }
  );

  if (!response.ok) {
    const error = new Error(`Error HTTP: ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const json = await response.json();

  return json.service;
}

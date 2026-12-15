// const API_URL = "https://service-market-api.vercel.app"
// const API_URL = "http://localhost:1234";
const API_URL = import.meta.env.VITE_API_URL;

export default async function getServices({ signal, ...filters } = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const queryParams = params.toString();

  const response = await fetch(`${API_URL}/services?${queryParams}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Error HTTP: ${response.status}`);
  }

  return response.json();
}

export async function getServiceById(id, { signal } = {}) {
  const response = await fetch(
    `${API_URL}/services/${encodeURIComponent(id)}`,
    { signal },
  );

  if (!response.ok) {
    const error = new Error(`Error HTTP: ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const json = await response.json();

  return json.service;
}

export async function getServiceSummary(id, { signal, onChunk } = {}) {
  const response = await fetch(
    `${API_URL}/ai/summary/${encodeURIComponent(id)}`,
    { signal },
  );

  if (!response.ok) {
    const error = new Error(`Error HTTP: ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunkText = decoder.decode(value, { stream: true });

      if (chunkText) {
        onChunk?.(chunkText);
      }
    }

    // Procesamos cualquier byte pendiente del decoder.
    const remainingText = decoder.decode();

    if (remainingText) {
      onChunk?.(remainingText);
    }
  } finally {
    reader.releaseLock();
  }
}

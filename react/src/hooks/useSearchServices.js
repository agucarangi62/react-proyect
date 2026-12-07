import { useState, useEffect } from "react";
import getServices from "../services/serviceService.js";

const INITIAL_FILTERS = {
  category: "",
  minPrice: "",
  maxPrice: "",
  rating: "",
  sortBy: "",
  deliveryTime: "",
  language: "",
};

const RESULT_PER_PAGE = 8;

export function useSearchServices() {
  const [textToFilter, setTextToFilter] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("text") || "";
  });

  const [debouncedText, setDebouncedText] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("text") || "";
  });

  const [selectedFilters, setSelectedFilters] = useState(() => {
    const params = new URLSearchParams(window.location.search);

    return {
      ...INITIAL_FILTERS,
      category: params.get("category") || "",
      minPrice: params.get("minPrice") || "",
      maxPrice: params.get("maxPrice") || "",
      rating: params.get("rating") || "",
      sortBy: params.get("sortBy") || "",
    };
  });

  const [currentPage, setCurrentPage] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const pageParam = params.get("page");
    const page = Number(pageParam);

    return pageParam !== null && Number.isInteger(page) && page > 0 ? page : 1;
  });

  // Datos provenientes de la API
  const [services, setServices] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounce de búsqueda
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedText(textToFilter);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [textToFilter]);

  // Obtener servicios desde la API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchServices() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();

        if (debouncedText.trim()) {
          params.append("text", debouncedText.trim());
        }

        const offset = (currentPage - 1) * RESULT_PER_PAGE;

        params.append("limit", RESULT_PER_PAGE);
        params.append("offset", offset);

        const json = await getServices({
          text: debouncedText.trim(),
          category: selectedFilters.category,
          minPrice: selectedFilters.minPrice,
          maxPrice: selectedFilters.maxPrice,
          rating: selectedFilters.rating,
          sortBy: selectedFilters.sortBy,
          limit: RESULT_PER_PAGE,
          offset,
          signal: controller.signal,
        });

        setServices(json.data);
        setTotalResults(json.total);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Error al obtener los servicios:", error);

        setError("No se pudieron cargar los servicios.");
        setServices([]);
        setTotalResults(0);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchServices();

    return () => controller.abort();
  }, [debouncedText, currentPage, selectedFilters]);

  // Sincronizar filtros y paginación con la URL
  useEffect(() => {
    const params = new URLSearchParams();

    if (debouncedText) params.append("text", debouncedText);

    if (selectedFilters.category)
      params.append("category", selectedFilters.category);

    if (selectedFilters.minPrice)
      params.append("minPrice", selectedFilters.minPrice);

    if (selectedFilters.maxPrice)
      params.append("maxPrice", selectedFilters.maxPrice);

    if (selectedFilters.rating) params.append("rating", selectedFilters.rating);

    if (selectedFilters.sortBy) params.append("sortBy", selectedFilters.sortBy);

    if (currentPage > 1) {
      params.append("page", currentPage);
    }

    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;

    window.history.replaceState({}, "", newUrl);
  }, [selectedFilters, debouncedText, currentPage]);

  // Paginación
  const totalPages = Math.ceil(totalResults / RESULT_PER_PAGE);

  const endResult = Math.min(currentPage * RESULT_PER_PAGE, totalResults);

  const resultLabel =
    totalResults === 0
      ? "0 resultados"
      : `Resultados ${endResult} de ${totalResults}`;

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name, value) => {
    setSelectedFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));

    setCurrentPage(1);
  };

  const handleTextFilter = (text) => {
    setCurrentPage(1);
    setTextToFilter(text);
  };

  const handleClearFilters = () => {
    setCurrentPage(1);
    setSelectedFilters({ ...INITIAL_FILTERS });
  };

  return {
    services,
    selectedFilters,
    currentPage,
    totalPages,
    totalResults,
    resultLabel,
    loading,
    error,
    textToFilter,

    handlePageChange,
    handleFilterChange,
    handleTextFilter,
    handleClearFilters,
  };
}

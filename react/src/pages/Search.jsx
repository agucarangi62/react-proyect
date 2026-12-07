
import styles from "./Search.module.css";
import Aside from "../components/Search/Aside.jsx";
import Pagination from "../components/Search/Pagination.jsx";
import ResultsSearchPage from "../components/Search/ResultsSearchPage.jsx";
import SearchFormSectionSearch from "../components/Search/SearchFormSectionSearch.jsx";

import { useSearchServices } from "../hooks/useSearchServices.js";
import { useState } from "react";

export default function SearchPage() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const handleToggleMobileFilters = () => {
    setIsMobileFiltersOpen((prev) => !prev);
  };

  const handleCloseMobileFilters = () => {
    setIsMobileFiltersOpen(false);
  };

  const {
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
  } = useSearchServices();

  const title = loading
    ? "Cargando resultados... - ServiceMarket"
    : `Resultados ${totalResults}, Página ${currentPage} - ServiceMarket`;

  return (
    <main className={styles.searchPage}>
      <title>{title}</title>

      <div className={styles.searchLayout}>
        <Aside
          selectedFilters={selectedFilters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          isOpen={isMobileFiltersOpen}
          onClose={handleCloseMobileFilters}
        />

        <section className={styles.searchContent}>
          <SearchFormSectionSearch
            onTextFilter={handleTextFilter}
            inicialText={textToFilter}
          />

          {loading ? (
            <p>Cargando resultados...</p>
          ) : error ? (
            <p>{error}</p>
          ) : (
            <ResultsSearchPage
              services={services}
              sortBy={selectedFilters.sortBy}
              onSortChange={(value) =>
                handleFilterChange("sortBy", value)
              }
              resultLabel={resultLabel}
              isMobileFiltersOpen={isMobileFiltersOpen}
              onToggleFilters={handleToggleMobileFilters}
            />
          )}

          {!loading && !error && totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </section>
      </div>
    </main>
  );
}

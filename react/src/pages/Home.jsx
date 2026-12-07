import { useEffect, useState } from "react";

import styles from "./Home.module.css";
import ServiceCard from "../components/ServiceCard.jsx";
import SearchFormSection from "../components/Home/SearchFormSection.jsx";

import getServices from "../services/serviceService.js";

export default function HomePage() {
  const [popularServices, setPopularServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPopularServices() {
      try {
        setLoading(true);

        const result = await getServices({
          sortBy: "popular",
          limit: 9,
          offset: 0,
          signal: controller.signal,
        });

        setPopularServices(result.data);

      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Error al obtener servicios populares:", error);
        setError("No se pudieron cargar los servicios.");

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPopularServices();

    return () => controller.abort();
  }, []);

  return (
    <>
      <SearchFormSection />

      <main className="container">
        <title>ServiceMarket - Encuentra servicios freelance</title>

        <section>
          <div className={styles.popularServices}>
            <h2>Servicios Populares</h2>

            {loading && <p>Cargando servicios...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && popularServices.length === 0 && (
              <p>No hay servicios disponibles.</p>
            )}

            {!loading && !error && (
              <div className={styles.services}>
                {popularServices.map((service) => (
                  <ServiceCard key={service.id} {...service} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}


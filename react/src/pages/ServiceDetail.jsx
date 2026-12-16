import { useEffect, useState } from "react";
import { useParams } from "react-router";

import styles from "./ServiceDetail.module.css";

import Breadcrumbs from "../components/service-detail/Breadcrumbs.jsx";
import FreelancerInfo from "../components/service-detail/FreelancerInfo.jsx";
import ServiceGallery from "../components/service-detail/ServiceGallery.jsx";
import ServiceDescription from "../components/service-detail/ServiceDescription.jsx";
import PricingCard from "../components/service-detail/PricingCard.jsx";
import Reviews from "../components/service-detail/Reviews.jsx";
import StarRating from "../components/service-detail/StarRating.jsx";
import ServiceActions from "../components/service-detail/ServiceActions.jsx";

import {
  getServiceById,
  getServiceSummary,
} from "../services/serviceService.js";

export default function ServiceDetail() {
  const { serviceId } = useParams();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [summary, setSummary] = useState(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState(null);

  async function handleSummarize(id) {
    setIsSummarizing(true);
    setSummary("");
    setSummaryError(null);

    try {
      await getServiceSummary(id, {
        onChunk: (chunkText) => {
          setSummary((prev) => prev + chunkText);
        },
      });
    } catch (error) {
      console.error("Error al generar el resumen:", error);

      setSummaryError("No se pudo generar el resumen. Intentá nuevamente.");
    } finally {
      setIsSummarizing(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function fetchService() {
      try {
        setLoading(true);
        setError(null);
        setService(null);

        const result = await getServiceById(serviceId, {
          signal: controller.signal,
        });

        setService(result);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Error al obtener el servicio:", error);

        setError(error.status === 404 ? "not-found" : "generic");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchService();

    return () => controller.abort();
  }, [serviceId]);

  if (loading) {
    return <main className="container">Cargando servicio...</main>;
  }

  if (error === "not-found" || !service) {
    return <main className="container">Servicio no encontrado.</main>;
  }

  if (error) {
    return (
      <main className="container">
        No se pudo cargar el servicio. Intentá nuevamente.
      </main>
    );
  }

  const categoryLabels = {
    design: "Diseño gráfico",
    technology: "Tecnología",
    marketing: "Marketing",
  };

  const breadcrumbs = [
    {
      label: "Servicios",
      href: "/search",
    },
    {
      label: categoryLabels[service.data.category] ?? "Servicios",
      href: `/search?category=${service.data.category}`,
    },
    {
      label: service.title,
    },
  ];

  const freelancer = {
    name: service.freelancer,
    avatar: service.avatar,
  };

  const serviceDescription = {
    description: service.details.description,
    deliverables: service.details.deliverables,
  };

  const reviewsData = {
    totalReviews: service.data.ratingCount,
    averageRating: service.data.rating,
    reviews: service.details.reviews,
  };

  const title = `${service.title ?? "Servicios"} - ServiceMarket`;

  return (
    <main className={`${styles.page} container`}>
      <title>{title}</title>

      <Breadcrumbs items={breadcrumbs} />

      <header className={styles.heading}>
        <h1>{service.title}</h1>

        <div className={styles.serviceRating}>
          <StarRating rating={service.data.rating} />
          <strong>{service.data.rating.toFixed(1)}</strong>
          <span>({service.data.ratingCount} reviews)</span>
        </div>
      </header>

      <div className={styles.freelancerActions}>
        <FreelancerInfo {...freelancer} />

        <ServiceActions
          serviceId={service.id}
          onSummarize={handleSummarize}
          isSummarizing={isSummarizing}
        />
      </div>

      
      {summaryError ? (
        <section
          className={`${styles.aiSummary} ${styles.aiSummaryError}`}
          role="alert"
        >
          <div className={styles.aiSummaryHeader}>
            <span aria-hidden="true">⚠️</span>
            <h3>No se pudo generar el resumen</h3>
          </div>

          <p>{summaryError}</p>
        </section>
      ) : isSummarizing ? (
        <section
          className={`${styles.aiSummary} ${styles.aiSummaryLoading}`}
          aria-live="polite"
        >
          <div className={styles.aiSummaryHeader}>
            <span aria-hidden="true">✨</span>
            <h3>Generando resumen con IA</h3>
            <span className={styles.aiSpinner} aria-hidden="true" />
          </div>

          <p>{summary || "Preparando resumen..."}</p>
        </section>
      ) : summary ? (
        <section className={styles.aiSummary}>
          <div className={styles.aiSummaryHeader}>
            <span aria-hidden="true">✨</span>
            <h3>Resumen generado con IA</h3>
          </div>

          <p>{summary}</p>
        </section>
      ) : null}

      <div className={styles.layout}>
        <div className={styles.mainContent}>
          <ServiceGallery images={service.details.images} />

          <ServiceDescription {...serviceDescription} />
        </div>

        <PricingCard plans={service.details.pricingPlans} />
      </div>

      <Reviews {...reviewsData} />
    </main>
  );
}

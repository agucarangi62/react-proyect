import styles from "./ServiceActions.module.css";

import {
  IconShare3,
  IconHeart,
  IconHeartFilled,
  IconSparkles,
} from "@tabler/icons-react";

import { useFavoritesStore } from "../../store/favoritesStore";
import { useAuthStore } from "../../store/authStore";

export default function ServiceActions({
  serviceId,
  onSummarize,
  isSummarizing = false,
}) {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const isFavorite = useFavoritesStore((state) => state.isFavorite(serviceId));

  return (
    <div className={styles.actions}>
      <button
        className={styles.shareBtn}
        type="button"
        aria-label="Compartir servicio"
      >
        <IconShare3 size={21} stroke={1.75} />
      </button>

      {isLoggedIn && (
        <button
          type="button"
          className={`${styles.favBtn} ${isFavorite ? styles.favBtnActive : ""}`}
          aria-label={
            isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"
          }
          onClick={() => toggleFavorite(serviceId)}
        >
          {isFavorite ? (
            <IconHeartFilled size={24} />
          ) : (
            <IconHeart size={24} stroke={2} />
          )}
        </button>
      )}

      <button
        type="button"
        className={styles.aiBtn}
        onClick={() => onSummarize?.(serviceId)}
        disabled={!onSummarize || isSummarizing}
      >
        <IconSparkles size={20} stroke={1.8} />

        <span>{isSummarizing ? "Generando resumen..." : "Resumir con IA"}</span>
      </button>
    </div>
  );
}

import styles from "./Header.module.css";
import { Link } from "./Link.jsx";
import { NavLink, useNavigate } from "react-router";
import { useAuthStore } from "../store/authStore.js";
import { useFavoritesStore } from "../store/favoritesStore.js";
import { IconHeart } from "@tabler/icons-react";
import { useState } from "react";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const { isLoggedIn, logout } = useAuthStore();
  const { countFavorites } = useFavoritesStore();

  const numberOfFavorites = countFavorites();

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header
      className={`${styles.siteHeader} ${isMenuOpen ? styles.menuOpen : ""}`}
    >
      <Link href="/">
        <h1>
          <svg
            fill="currentColor"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              clipRule="evenodd"
              d="M39.475 21.6262C40.358 21.4363 40.6863 21.5589 40.7581 21.5934C40.7876 21.655 40.8547 21.857 40.8082 22.3336C40.7408 23.0255 40.4502 24.0046 39.8572 25.2301C38.6799 27.6631 36.5085 30.6631 33.5858 33.5858C30.6631 36.5085 27.6632 38.6799 25.2301 39.8572C24.0046 40.4502 23.0255 40.7407 22.3336 40.8082C21.8571 40.8547 21.6551 40.7875 21.5934 40.7581C21.5589 40.6863 21.4363 40.358 21.6262 39.475C21.8562 38.4054 22.4689 36.9657 23.5038 35.2817C24.7575 33.2417 26.5497 30.9744 28.7621 28.762C30.9744 26.5497 33.2417 24.7574 35.2817 23.5037C36.9657 22.4689 38.4054 21.8562 39.475 21.6262ZM4.41189 29.2403L18.7597 43.5881C19.8813 44.7097 21.4027 44.9179 22.7217 44.7893C24.0585 44.659 25.5148 44.1631 26.9723 43.4579C29.9052 42.0387 33.2618 39.5667 36.4142 36.4142C39.5667 33.2618 42.0387 29.9052 43.4579 26.9723C44.1631 25.5148 44.659 24.0585 44.7893 22.7217C44.9179 21.4027 44.7097 19.8813 43.5881 18.7597L29.2403 4.41187C27.8527 3.02428 25.8765 3.02573 24.2861 3.36776C22.6081 3.72863 20.7334 4.58419 18.8396 5.74801C16.4978 7.18716 13.9881 9.18353 11.5858 11.5858C9.18354 13.988 7.18717 16.4978 5.74802 18.8396C4.58421 20.7334 3.72865 22.6081 3.36778 24.2861C3.02574 25.8765 3.02429 27.8527 4.41189 29.2403Z"
              fillRule="evenodd"
            ></path>
          </svg>
          ServiceMarket
        </h1>
      </Link>

      <div className={styles.headerContent} id="header-menu">
        <nav onClick={closeMenu}>
          <NavLink
            className={({ isActive }) => (isActive ? styles.isActive : "")}
            to="/search"
          >
            Explorar
          </NavLink>
          <Link href="#">¿Cómo funciona?</Link>
          <Link href="#">Conviertete en vendedor</Link>
        </nav>

        <div className={styles.headerActions} onClick={closeMenu}>
          {isLoggedIn ? (
            <>
              <NavLink
                className={({ isActive }) =>
                  `${styles.headerLink} ${isActive ? styles.isActive : ""}`
                }
                to="/favorites"
              >
                Favorites:({numberOfFavorites})
                <IconHeart size={21} stroke={1.5} />
              </NavLink>

              <NavLink
                className={({ isActive }) =>
                  `${styles.headerLink} ${isActive ? styles.isActive : ""}`
                }
                to="/profile"
              >
                Profile
              </NavLink>

              <button
                type="button"
                className={styles.btnPrimary}
                onClick={handleLogout}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link href="/login" className={styles.btnPrimary}>
              Iniciar sesión
            </Link>
          )}

          {!isLoggedIn && (
            <Link href="#" className={styles.btnSecondary}>
              Registrarse
            </Link>
          )}
        </div>
      </div>

      <button
        className={styles.menuToggle}
        type="button"
        onClick={toggleMenu}
        aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={isMenuOpen}
        aria-controls="header-menu"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
      </button>
    </header>
  );
}

import { NavLink, Outlet, useLocation } from "react-router";
import styles from "./AuthLayout.module.css";

export default function AuthLayout() {
  const { pathname } = useLocation();

  const isRegister = pathname === "/register";

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.heading}>
          <h1>{isRegister ? "Crea tu cuenta" : "Bienvenido de nuevo"}</h1>

          <p>
            {isRegister
              ? "Crea tu cuenta y comienza a conectar con profesionales y clientes"
              : "Inicia sesión para continuar con tus proyectos y servicios"}
          </p>
        </header>

        <section className={styles.card}>
          <nav className={styles.tabs}>
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `${styles.tab} ${isActive ? styles.active : ""}`
              }
            >
              Iniciar Sesión
            </NavLink>

            <NavLink
              to="/register"
              className={({ isActive }) =>
                `${styles.tab} ${isActive ? styles.active : ""}`
              }
            >
              Registrarse
            </NavLink>
          </nav>

          <div className={styles.content}>
            <Outlet />

            <div className={styles.socialDivider}>
              <span></span>
              <p>o continúa con</p>
              <span></span>
            </div>

            <div className={styles.socialButtons}>
              <button type="button" className={styles.socialButton}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.9c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6c4.51-4.17 7.11-10.31 7.11-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.86.92 7.51 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button type="button" className={styles.socialButton}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="#0A66C2"
                  aria-hidden="true"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.56 9h3.554v11.452H3.56z" />
                </svg>
                <span>LinkedIn</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

import { useState } from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import styles from "./Login.module.css";
import { useNavigate } from "react-router";
import { useAuthStore } from "../store/authStore.js";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    login();
    navigate("/");
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="email">Correo electrónico</label>

        <input
          type="email"
          id="email"
          name="email"
          placeholder="tu@email.com"
          autoComplete="email"
          required
        />
      </div>

      <div className={styles.field}>
        <div className={styles.passwordHeading}>
          <label htmlFor="password">Contraseña</label>

          <button type="button" className={styles.forgotPassword}>
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        <div className={styles.passwordWrapper}>
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            name="password"
            placeholder="Introduce tu contraseña"
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className={styles.togglePassword}
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <IconEyeOff size={20} stroke={1.8} />
            ) : (
              <IconEye size={20} stroke={1.8} />
            )}
          </button>
        </div>
      </div>

      <button type="submit" className={styles.submitButton}>
        Iniciar sesión
      </button>
    </form>
  );
}

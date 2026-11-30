import { useState } from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import styles from "./Register.module.css";
import { useNavigate } from "react-router";
import { useAuthStore } from "../store/authStore.js";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setPasswordError("Las contraseñas no coinciden.");
      return;
    }

    setPasswordError("");

    login();
    navigate("/");
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="name">Nombre completo</label>

        <input
          type="text"
          id="name"
          name="name"
          placeholder="Tu nombre completo"
          autoComplete="name"
          required
        />
      </div>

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
        <label htmlFor="password">Contraseña</label>

        <div className={styles.passwordWrapper}>
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            name="password"
            placeholder="Crea una contraseña"
            autoComplete="new-password"
            minLength={8}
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

      <div className={styles.field}>
        <label htmlFor="confirmPassword">Confirmar contraseña</label>

        <div className={styles.passwordWrapper}>
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            name="confirmPassword"
            placeholder="Repite tu contraseña"
            autoComplete="new-password"
            onChange={() => setPasswordError("")}
            required
          />

          <button
            type="button"
            className={styles.togglePassword}
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            aria-label={
              showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            aria-pressed={showConfirmPassword}
          >
            {showConfirmPassword ? (
              <IconEyeOff size={20} stroke={1.8} />
            ) : (
              <IconEye size={20} stroke={1.8} />
            )}
          </button>
        </div>
        {passwordError && (
          <p className={styles.fieldError} role="alert">
            {passwordError}
          </p>
        )}
      </div>

      <button type="submit" className={styles.submitButton}>
        Crear cuenta
      </button>
    </form>
  );
}

import { test, expect } from "@playwright/test";

test("Iniciar y cerrar sesión correctamente", async ({ page }) => {
  await page.goto("http://localhost:5173/login");

  // Iniciar sesión
  await page.getByLabel("Correo electrónico").fill("ejemplo@ejemplo.com");
  await page.getByLabel("Contraseña", { exact: true }).fill("123456");

  await page.getByRole("button", { name: "Iniciar sesión" }).click();

  // Comprobar que estamos en Home
  await expect(page).toHaveURL("http://localhost:5173/");

  // Comprobar que aparece el contenido para usuarios autenticados
  const logoutButton = page.getByRole("button", {
    name: "Cerrar sesión",
  });

  await expect(logoutButton).toBeVisible();

  // Cerrar sesión
  await logoutButton.click();

  // Comprobar que volvimos al login
  await expect(page).toHaveURL("http://localhost:5173/login");

  // Comprobar que el formulario está disponible nuevamente
  await expect(page.getByLabel("Correo electrónico")).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Iniciar sesión" })
  ).toBeVisible();

  // Comprobar que ya no aparece el botón de cerrar sesión
  await expect(logoutButton).toHaveCount(0);
});
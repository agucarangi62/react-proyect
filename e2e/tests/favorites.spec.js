// @ts-check
import { test, expect } from "@playwright/test";

test("Permite agregar servicios a favoritos y consultarlos", async ({
  page,
}) => {
  await page.goto("http://localhost:5173");

  // Ir al login desde el Header
  await page.getByRole("link", { name: "Iniciar sesión" }).click();

  await expect(page).toHaveURL("http://localhost:5173/login");

  // Iniciar sesión
  await page.getByLabel("Correo electrónico").fill("ejemplo@ejemplo.com");
  await page.getByLabel("Contraseña", { exact: true }).fill("123456");

  await page.getByRole("button", { name: "Iniciar sesión" }).click();

  // Comprobar que volvimos al Home
  await expect(page).toHaveURL("http://localhost:5173/");

  // Ir a Explorar
  await page.getByRole("link", { name: "Explorar" }).click();

  await expect(page).toHaveURL("http://localhost:5173/search");

  // Buscar servicios
  const searchBar = page.getByRole("searchbox");
  await searchBar.fill("interface");

  // Esperar a que aparezcan al menos dos servicios
  const serviceCards = page.getByRole("article");

  await expect(serviceCards.nth(0)).toBeVisible();
  await expect(serviceCards.nth(1)).toBeVisible();

  // Agregar los primeros dos servicios a favoritos
  const firstService = serviceCards.nth(0);
  const secondService = serviceCards.nth(1);

  await firstService
    .getByRole("button", { name: "Agregar a favoritos" })
    .click();

  await secondService
    .getByRole("button", { name: "Agregar a favoritos" })
    .click();

  // Comprobar que ambos servicios fueron agregados
  await expect(
    firstService.getByRole("button", { name: "Quitar de favoritos" })
  ).toHaveAttribute("aria-pressed", "true");

  await expect(
    secondService.getByRole("button", { name: "Quitar de favoritos" })
  ).toHaveAttribute("aria-pressed", "true");

  // Comprobar que el contador del Header se actualizó
  const favoritesLink = page.getByRole("link", {
    name: /Favorites:\s*\(2\)/i,
  });

  await expect(favoritesLink).toBeVisible();

  // Ir a favoritos desde el Header
  await favoritesLink.click();

  await expect(page).toHaveURL("http://localhost:5173/favorites");

//   // Comprobar que aparecen los dos servicios guardados
//   await expect(page.getByRole("article")).toHaveCount(2);
});

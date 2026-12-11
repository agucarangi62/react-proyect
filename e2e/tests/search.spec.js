// @ts-check
import { test, expect } from "@playwright/test";

test("Permite buscar un servicio y abrir su detalle", async ({ page }) => {
  await page.goto("http://localhost:5173");

  // Buscar servicio
  const searchBar = page.getByRole("searchbox");
  await searchBar.fill("minimalista");

  await page.getByRole("button", { name: "Buscar" }).click();

  // Comprobar que se aplicó la búsqueda
  await expect(page).toHaveURL(/\/search\?text=minimalista/);

  // Comprobar que aparece el servicio esperado
  const serviceTitle = page.getByRole("link", {
    name: "Diseñaré un logotipo minimalista y moderno para tu negocio",
    exact: true,
  });

  await expect(serviceTitle).toBeVisible();

  // Abrir detalle del servicio
  await serviceTitle.click();

  // Comprobar que navegamos al detalle
  await expect(page).toHaveURL(/\/service\/[^/]+$/);
});
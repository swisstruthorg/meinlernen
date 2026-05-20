import { expect, test } from "@playwright/test";

test("setup-to-child handoff persists the child profile before mission home", async ({ page }) => {
  await page.goto("/setup");

  await expect(page.getByRole("heading", { name: "Lernprofil vorbereiten" })).toBeVisible();
  await expect(page.getByLabel("Spitzname")).toBeVisible();
  await expect(page.getByLabel("Klassenstufe")).toBeVisible();
  await expect(page.getByLabel("Interessen")).toBeVisible();

  await expect(page.getByLabel("Vorname")).toHaveCount(0);
  await expect(page.getByLabel("Nachname")).toHaveCount(0);
  await expect(page.getByLabel("E-Mail")).toHaveCount(0);

  await page.getByLabel("Spitzname").fill("Mila");
  await page.getByLabel("Klassenstufe").selectOption("4");
  await page.getByLabel("Interessen").fill("Tiere und Fussball");
  await page.getByRole("button", { name: "Weiter zum Kinderbereich" }).click();

  await expect(page).toHaveURL("/child");
  await expect(page.getByRole("heading", { name: /Mila/ })).toBeVisible();
  await expect(page.getByText("Startklar für die 4. Klasse")).toBeVisible();
  await expect(page.getByText("Tiere und Fussball").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Mission starten" })).toBeVisible();
});

test("child route already exposes one obvious mission start action", async ({ page }) => {
  await page.goto("/child");

  await expect(page.getByRole("button", { name: "Mission starten" })).toBeVisible();
});

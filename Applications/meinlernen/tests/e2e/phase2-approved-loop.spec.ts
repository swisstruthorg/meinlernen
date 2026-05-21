import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 1024, height: 768 },
  isMobile: true,
  hasTouch: true,
});

test("Phase 2 approved child loop starts, resumes, completes, rewards, and exposes parent trust facts", async ({
  page,
}) => {
  await page.goto("/setup");

  await page.getByLabel("Spitzname").fill("Mila");
  await page.getByLabel("Klassenstufe").selectOption("4");
  await page.getByLabel("Interessen").fill("Tiere und Fussball");
  await page.getByRole("button", { name: "Weiter zum Kinderbereich" }).click();

  await expect(page).toHaveURL("/child");
  await expect(page.getByRole("heading", { name: /Mila/ })).toBeVisible();
  await expect(page.getByText("Startklar für die 4. Klasse")).toBeVisible();

  const startMission = page.getByRole("button", { name: /Mission starten/ });
  await expect(startMission).toBeVisible();
  await startMission.click();

  await expect(page).toHaveURL(/\/child\/mission/);
  await expect(page.getByText(/Aufgabe 1 von [5-8]/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Brüche|Anteile|Mission/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Hinweis" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ich weiss es nicht" })).toBeVisible();

  await page.getByLabel(/Antwort|Zähler|Anteil/).first().fill("1/2");
  await page.getByRole("button", { name: /Prüfen|Antwort prüfen/ }).click();
  await expect(page.getByRole("heading", { name: "Richtig" })).toBeVisible();
  await page.getByRole("button", { name: /Weiter/ }).click();

  await page.getByRole("button", { name: "Hinweis" }).click();
  await expect(page.getByRole("heading", { name: "Hinweis" })).toBeVisible();
  await page.getByRole("button", { name: "Ich weiss es nicht" }).click();
  await expect(page.getByText(/Gut weitergemacht|Noch nicht ganz/)).toBeVisible();
  await page.getByRole("button", { name: /Weiter/ }).click();

  await page.goto("/child");
  const resumeMission = page.getByRole("button", { name: /Mission fortsetzen/ });
  await expect(resumeMission).toBeVisible();
  await expect(page.getByText(/Aufgabe 3 von [5-8]/).first()).toBeVisible();
  await resumeMission.click();

  await expect(page).toHaveURL(/\/child\/mission/);
  await expect(page.getByText(/Aufgabe 3 von [5-8]/)).toBeVisible();
  await expect(page.getByText("Richtig")).toHaveCount(0);

  const successHeading = page.getByRole("heading", { name: "Mission geschafft" });

  await page.getByRole("button", { name: "Ich weiss es nicht" }).click();
  await expect(page.getByRole("heading", { name: "Gut weitergemacht" })).toBeVisible();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText(/Aufgabe 4 von [5-8]/)).toBeVisible();

  await page.getByRole("button", { name: "Ich weiss es nicht" }).click();
  await expect(page.getByRole("heading", { name: "Gut weitergemacht" })).toBeVisible();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText(/Aufgabe 5 von [5-8]/)).toBeVisible();

  await page.getByRole("button", { name: "Ich weiss es nicht" }).click();
  await expect(successHeading).toBeVisible();
  await expect(page.getByLabel("Sammelkarte freigeschaltet")).toBeVisible();

  await expect(successHeading).toBeVisible();
  await expect(page.getByLabel("Sammelkarte freigeschaltet")).toBeVisible();

  await page.goto("/child");
  await expect(page.getByRole("heading", { name: "Heute geübt" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sammelkarten-Regal" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Für Eltern/ })).toBeVisible();

  await page.getByRole("link", { name: /Für Eltern/ }).click();
  await expect(page.getByRole("heading", { name: /Für Eltern|Was heute geübt wurde/ })).toBeVisible();
  await expect(page.getByText("Geprüft", { exact: true })).toBeVisible();
  await expect(page.getByText("Lehrplan-bezogen", { exact: true })).toBeVisible();
  await expect(page.getByText("Deterministisch geprüft", { exact: true })).toBeVisible();
  await expect(page.getByText("Werbefrei", { exact: true })).toBeVisible();
  await expect(page.getByText("Kindgerecht", { exact: true })).toBeVisible();
});

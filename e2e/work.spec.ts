import { expect, test } from "@playwright/test";
import { API, open, signIn, SITE, totp, unique } from "./helpers";

test("a booking is confirmed and paid", async ({ page, request }) => {
  // A customer books through the public API, then staff handle it on the phone screen.
  const name = `Guest ${unique()}`;
  const account = await request.post(`${API}/customer-auth/register`, {
    data: { name, email: `${unique()}@example.com`, phone: "+94771234567", password: "river-test-password", is_local: true },
  });
  const { access_token } = await account.json();
  const month = new Date(Date.now() + (60 + Math.floor(Math.random() * 200)) * 864e5).toISOString().slice(0, 7);
  const { days } = await (await request.get(`${API}/availability/calendar?month=${month}`)).json();
  const free = days.filter((d: { available_slots_count: number }) => d.available_slots_count > 0);
  const day = free[Math.floor(Math.random() * free.length)];
  const [pkg] = await (await request.get(`${API}/packages`)).json();
  const booked = await request.post(`${API}/bookings/checkout`, {
    headers: { Authorization: `Bearer ${access_token}` },
    data: { date: day.date, slot: day.slots.find((s: { available: boolean }) => s.available).slot, audience: "LOCAL", adults: 2, package_id: pkg.id },
  });
  expect(booked.status()).toBe(201);

  await signIn(page);
  await open(page, "/bookings", "Bookings");
  await page.getByLabel("Search bookings").fill(name);
  await page.getByRole("button", { name: new RegExp(name) }).click();
  const sheet = page.getByRole("dialog", { name });
  await sheet.getByRole("button", { name: "Confirm booking" }).click();
  await expect(sheet.getByText("Confirmed", { exact: true })).toBeVisible();
  await sheet.getByRole("button", { name: "Record payment" }).click();
  await page.getByRole("button", { name: "Record payment" }).click();
  await expect(sheet.getByText("Paid", { exact: true })).toBeVisible();

  // The customer asks to be deleted: refused until the trip is over, then the booking stays without a name.
  const { reference } = await booked.json();
  const remove = async () => {
    await open(page, "/customers", "Customers");
    await page.getByLabel("Search customers").fill(name);
    await page.getByRole("button", { name: `Delete ${name}` }).click();
    await page.getByRole("button", { name: "Delete customer" }).click();
  };
  await remove();
  await expect(page.getByText(`Finish or cancel booking ${reference} first`)).toBeVisible();
  await open(page, "/bookings", "Bookings");
  await page.getByLabel("Search bookings").fill(reference);
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await sheet.getByRole("button", { name: "Trip finished" }).click();
  await expect(sheet.getByText("Completed", { exact: true })).toBeVisible();
  await remove();
  await expect(page.getByText("Nobody matches.")).toBeVisible();
  await open(page, "/bookings", "Bookings");
  await page.getByLabel("Search bookings").fill(reference);
  await page.getByRole("button", { name: /Deleted customer/ }).click();
  const kept = page.getByRole("dialog", { name: "Deleted customer" });
  await expect(kept.getByText("Paid", { exact: true })).toBeVisible();
  await expect(kept.getByRole("link", { name: "Call" })).toHaveCount(0);
});

test("an edit appears on the public site at once", async ({ page, request }) => {
  const question = `Test question ${unique()}?`;
  await signIn(page);
  await open(page, "/faqs", "Questions");
  await page.getByRole("button", { name: "Add question" }).click();
  await page.getByLabel("Question", { exact: true }).fill(question);
  await page.getByLabel("Answer").fill("An answer");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(question)).toBeVisible();
  await expect.poll(async () => (await request.get(SITE)).text()).toContain(question);

  await page.getByRole("button", { name: `Delete ${question}` }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText(question)).toHaveCount(0);
  await expect.poll(async () => (await request.get(SITE)).text()).not.toContain(question);
});

test("staff see only their own area, and can add a sign-in code", async ({ page }) => {
  const email = `${unique()}@example.com`;
  const password = "temporary-pass-phrase";
  await signIn(page);
  await open(page, "/users", "Staff");
  await page.getByRole("button", { name: "Add staff" }).click();
  await page.getByLabel("Name").fill("Test Editor");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("First password").fill(password);
  await page.getByLabel("Role").selectOption("CONTENT_EDITOR");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(email)).toBeVisible();
  await open(page, "/account", "My account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);

  await signIn(page, email, password);
  await expect(page.getByRole("heading", { name: "Home page" })).toBeVisible();
  await page.goto("/users");
  await expect(page).toHaveURL(/\/content$/);

  await open(page, "/account", "My account");
  await page.getByRole("button", { name: "Set up sign-in code" }).click();
  const secret = await page.locator("strong.break-all").innerText();
  await page.getByLabel("6-digit code").fill(totp(secret));
  await page.getByRole("button", { name: "Turn on sign-in code" }).click();
  await expect(page.getByText("You enter a code from your phone")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, email, password);
  // The next code: the API accepts each one only once, and one step ahead.
  await page.getByLabel("6-digit code").fill(totp(secret, Date.now() + 30_000));
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Home page" })).toBeVisible();
});

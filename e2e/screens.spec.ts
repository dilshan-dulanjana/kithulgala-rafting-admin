import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { open, signIn } from "./helpers";

const SCREENS: [string, string][] = [
  ["/", "Today"], ["/bookings", "Bookings"], ["/calendar", "Calendar"], ["/customers", "Customers"], ["/content", "Home page"],
  ["/packages", "Packages"], ["/activities", "Activities"], ["/events", "Offers"], ["/media", "Photos"], ["/videos", "Videos"],
  ["/reviews", "Reviews"], ["/faqs", "Questions"], ["/posts", "Stories"], ["/settings", "Settings"], ["/users", "Staff"],
  ["/audit", "Activity log"], ["/account", "My account"], ["/more", "More"],
];

test("every screen is accessible, fits and logs no errors", async ({ page }) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && !m.text().includes("401") && problems.push(`${page.url()} ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`${page.url()} ${e.message}`));
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Today" })).toBeVisible();
  for (const [path, heading] of SCREENS) {
    await open(page, path, heading);
    await expect(page.getByText("Loading…")).toHaveCount(0);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (extra > 0) problems.push(`${path} scrolls sideways by ${extra}px`);
    const { violations } = await new AxeBuilder({ page }).analyze();
    problems.push(...violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`));
  }
  expect(problems).toEqual([]);
});

test("nothing is shown without signing in", async ({ page }) => {
  await page.goto("/bookings");
  await expect(page).toHaveURL(/\/login$/);
});

test("security headers are present", async ({ request }) => {
  const headers = (await request.get("/login")).headers();
  expect(headers["content-security-policy"]).toMatch(/script-src 'self' 'nonce-/);
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-robots-tag"]).toContain("noindex");
});

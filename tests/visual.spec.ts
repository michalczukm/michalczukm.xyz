import { readFileSync, statSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const pages = {
	home: "/",
	talks: "/talks/",
	projects: "/projects/",
	assets: "/assets/",
	"404": "/404.html",
};

const viewports = {
	desktop: { width: 1440, height: 900 },
	mobile: { width: 390, height: 844 },
};

function builtFile(url: URL) {
	const path = decodeURI(url.pathname);
	return `dist${path.endsWith("/") ? path + "index.html" : path}`;
}

test.beforeEach(async ({ page }) => {
	await page.route("http://localhost/**", (route) => {
		return route.fulfill({ path: builtFile(new URL(route.request().url())) });
	});
	await page.route("https://img.youtube.com/vi/*/mqdefault.jpg", (route) =>
		route.fulfill({
			contentType: "image/svg+xml",
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#252525"/><path d="M148 70v40l32-20z" fill="white"/></svg>',
		})
	);
});

async function openPage(page: Page, path: string) {
	await page.goto(`http://localhost${path}`);
	await page.evaluate(async () => {
		await Promise.all(
			Array.from(document.images, (image) => {
				image.loading = "eager";
				return image.decode();
			})
		);
	});
}

test("a stale homepage hides past talks and keeps the final day", async ({ page }) => {
	await page.clock.setFixedTime(new Date("2026-05-21T22:00:00Z"));
	const schedule = `<section id="upcoming"><ul>
		<li data-end="2026-05-21">Yesterday</li>
		<li data-end="2026-05-22">Today</li>
	</ul></section>`;
	const html = readFileSync("dist/index.html", "utf8").replace("<main ", schedule + "<main ");
	await page.route("http://localhost/", (route) =>
		route.fulfill({ contentType: "text/html", body: html })
	);
	await openPage(page, pages.home);
	await expect(page.locator("body > #upcoming li")).toHaveText(["Today"]);
});

test("local links, social images and talk thumbnails resolve", async ({ page }) => {
	for (const path of Object.values(pages)) {
		await openPage(page, path);
		const links = await page
			.locator("[href], [src]")
			.evaluateAll((nodes) =>
				nodes.map((node) => node.getAttribute("href") ?? node.getAttribute("src")!)
			);
		for (const property of ["og:image", "twitter:image"]) {
			const image = await page.locator(`meta[property="${property}"]`).getAttribute("content");
			expect(image).toMatch(/^https:\/\/michalczukm\.xyz\//);
			links.push(image!);
		}
		for (const href of new Set(links)) {
			const url = new URL(href, page.url());
			if (url.origin !== "http://localhost" && url.origin !== "https://michalczukm.xyz") continue;
			expect(
				statSync(builtFile(url), { throwIfNoEntry: false })?.isFile(),
				`${path} → ${href}`
			).toBe(true);
		}
		if (path === pages.talks || path === pages.projects) {
			await expect(page.locator('header nav [aria-current="page"]')).toHaveAttribute("href", path);
		}
		if (path === pages.talks) {
			const links = page.locator('article a[aria-label^="Watch:"]');
			await expect(links.first()).toBeVisible();
			await expect(links.locator("img")).toHaveCount(await links.count());
			await expect(links.locator('img[src^="data:"]')).toHaveCount(0);
		}
	}
});

test("both speaker bios are inline", async ({ page }) => {
	await openPage(page, pages.assets);
	for (const lang of ["en", "pl"]) {
		const paragraph = page.locator(`main section[lang="${lang}"] p:not(:has(a))`).first();
		await expect(paragraph).toBeVisible();
		await expect(paragraph).not.toBeEmpty();
	}
});

test("manual dark mode overrides a light browser preference after reload", async ({ page }) => {
	await page.emulateMedia({ colorScheme: "light" });
	await openPage(page, pages.home);
	const toggle = page.getByRole("button", { name: "Toggle Dark Mode" });
	await expect(toggle).toHaveAttribute("aria-pressed", "false");
	const lightButton = await toggle.evaluate((button) => getComputedStyle(button).backgroundColor);
	const lightPage = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

	await toggle.click();
	await page.reload();
	await expect(toggle).toHaveAttribute("aria-pressed", "true");
	await expect(toggle).not.toHaveCSS("background-color", lightButton);
	await expect(page.locator("body")).not.toHaveCSS("background-color", lightPage);
});

test("mobile navigation follows the toggle and Escape restores focus", async ({ page }) => {
	await page.setViewportSize(viewports.mobile);
	await openPage(page, pages.home);
	const toggle = page.getByRole("button", { name: "Main menu" });
	await toggle.press("Enter");
	await page.keyboard.press("Tab");
	await expect(page.locator("header nav a").first()).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(toggle).toBeFocused();
	await expect(page.locator("header nav")).toBeHidden();
});

for (const [device, viewport] of Object.entries(viewports)) {
	for (const colorScheme of ["light", "dark"] as const) {
		test.describe(`${device} ${colorScheme}`, () => {
			test.use({ viewport, colorScheme });

			for (const [name, path] of Object.entries(pages)) {
				test(name, async ({ page }) => {
					await openPage(page, path);
					await page.evaluate(() => {
						// Calendar changes should not invalidate the layout baselines.
						document.querySelector("#upcoming")?.remove();
						const copyright = document.querySelector("footer div")?.firstChild;
						if (copyright?.nodeValue) {
							copyright.nodeValue = copyright.nodeValue.replace(/\d{4}/, "2026");
						}
					});
					await expect(page).toHaveScreenshot(`${name}-${device}-${colorScheme}.webp`, {
						fullPage: true,
					});
				});
			}
		});
	}
}

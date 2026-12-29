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

async function openPage(page: Page, path: string) {
	await page.route("http://localhost/**", (route) => {
		const { pathname } = new URL(route.request().url());
		const file = pathname.endsWith("/") ? pathname + "index.html" : pathname;
		return route.fulfill({ path: `dist${file}` });
	});
	await page.route("https://img.youtube.com/vi/*/mqdefault.jpg", (route) =>
		route.fulfill({
			contentType: "image/svg+xml",
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#252525"/><path d="M148 70v40l32-20z" fill="white"/></svg>',
		})
	);

	await page.goto(`http://localhost${path}`);
	await page.evaluate(async () => {
		const copyright = document.querySelector("footer div")?.firstChild;
		if (copyright?.nodeValue) {
			copyright.nodeValue = copyright.nodeValue.replace(/\d{4}/, "2026");
		}

		await Promise.all(
			Array.from(document.images, (image) => {
				image.loading = "eager";
				return image.decode();
			})
		);
	});
}

for (const [device, viewport] of Object.entries(viewports)) {
	for (const colorScheme of ["light", "dark"] as const) {
		test.describe(`${device} ${colorScheme}`, () => {
			test.use({ viewport, colorScheme });

			for (const [name, path] of Object.entries(pages)) {
				test(name, async ({ page }) => {
					await openPage(page, path);
					await expect(page).toHaveScreenshot(`${name}-${device}-${colorScheme}.webp`, {
						fullPage: true,
					});
				});
			}
		});
	}
}

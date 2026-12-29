import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
	site: "https://michalczukm.xyz/",
	integrations: [
		sitemap({
			filter: (page) => !page.includes("/assets"),
		}),
	],
	prefetch: true,
	compressHTML: true,
});

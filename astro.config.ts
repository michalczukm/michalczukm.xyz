import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
	site: "https://michalczukm.xyz/",
	integrations: [
		sitemap({
			filter: (page) => !page.includes("/assets"),
		}),
	],
	vite: { plugins: [tailwindcss()] },
	prefetch: true,
	compressHTML: true,
});

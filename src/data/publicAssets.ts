import { readdir, stat } from "node:fs/promises";
import { extname, join } from "node:path";

const CONTENT_TYPES: Record<string, string> = {
	".avif": "image/avif",
	".gif": "image/gif",
	".jpeg": "image/jpeg",
	".jpg": "image/jpeg",
	".png": "image/png",
	".svg": "image/svg+xml",
	".webp": "image/webp",
};

export function assetRoute(name: string) {
	// Astro treats URL delimiters as syntax even in static route parameters.
	const file = name.replace(/[~#?%:\\]/g, (c) => "~" + c.charCodeAt(0).toString(16));
	return { file, href: `/assets/${encodeURI(file)}` };
}

export async function listPublicAssets() {
	const directory = join(process.cwd(), "src/assets");
	const entries = await readdir(directory, { withFileTypes: true });
	const assets = [];
	for (const entry of entries) {
		const { name } = entry;
		const extension = extname(name).toLowerCase();
		const contentType = CONTENT_TYPES[extension];
		if (!entry.isFile() || !contentType) continue;
		const path = join(directory, name);
		const { size } = await stat(path);
		assets.push({ name, path, size, extension, contentType, ...assetRoute(name) });
	}
	return assets.sort((a, b) => a.name.localeCompare(b.name));
}

export const formatBytes = (bytes: number) => {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} kB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

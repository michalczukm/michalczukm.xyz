import { readFile } from "node:fs/promises";
import type { APIRoute, GetStaticPaths } from "astro";
import { listPublicAssets } from "@/data/publicAssets";

export const getStaticPaths = (async () => {
	const assets = await listPublicAssets();
	return assets.map(({ file, path, contentType }) => ({
		params: { file },
		props: { path, contentType },
	}));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
	const body = await readFile(props.path);
	return new Response(body, {
		headers: {
			"Content-Type": props.contentType,
			"Cache-Control": "public, max-age=3600",
		},
	});
};

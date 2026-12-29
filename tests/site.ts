import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";
import { listPublicAssets } from "../src/data/publicAssets.ts";
import { upcomingTalks } from "../src/data/talks.ts";

test("the public asset directory contains just the listed originals and index", async () => {
	const assets = await listPublicAssets();
	const expected = ["index.html", ...assets.map((asset) => asset.file)];
	assert.deepEqual((await readdir("dist/assets")).sort(), expected.sort());
	for (const { path, file } of assets) {
		assert.doesNotMatch(file, /\.ttf$/i);
		assert.deepEqual(await readFile(`dist/assets/${file}`), await readFile(path));
	}
});

test("talks expire at midnight in Warsaw after their final day", () => {
	const details = { name: "Conference", url: "https://example.com/", talkTitle: "Talk" };
	const oneDay = { ...details, dateFrom: "2026-05-21" };
	const twoDays = { ...oneDay, dateFrom: "2026-05-20", dateTo: "2026-05-21" };
	const events = [oneDay, twoDays];

	assert.deepEqual(upcomingTalks(events, new Date("2026-05-21T21:59:59Z")), [twoDays, oneDay]);
	assert.deepEqual(upcomingTalks(events, new Date("2026-05-21T22:00:00Z")), []);
});

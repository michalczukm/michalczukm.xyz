import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import prettier from "eslint-plugin-prettier/recommended";
import ts from "typescript-eslint";

export default defineConfig(
	globalIgnores([".astro/", ".scratch/", "dist/", "test-results/"]),
	js.configs.recommended,
	{ files: ["**/*.ts"], extends: [ts.configs.recommended] },
	astro.configs.recommended,
	astro.configs["jsx-a11y-recommended"],
	prettier,
	{ files: ["**/*.astro", "**/*.astro/*"], rules: { "prettier/prettier": "off" } }
);

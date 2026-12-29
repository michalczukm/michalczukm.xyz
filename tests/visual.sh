#!/bin/sh
set -eu

version=$(node -p "require('@playwright/test/package.json').version")
mkdir -p test-results
exec docker run --rm --init --platform linux/amd64 --network none \
	--user "$(id -u):$(id -g)" -e HOME=/tmp -w /work \
	-v "$PWD/node_modules:/work/node_modules:ro" \
	-v "$PWD/dist:/work/dist:ro" \
	-v "$PWD/tests:/work/tests" \
	-v "$PWD/test-results:/work/test-results" \
	"mcr.microsoft.com/playwright:v${version}-noble" \
	node node_modules/@playwright/test/cli.js test --forbid-only --output=test-results/visual "$@"

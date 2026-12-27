import { defineConfig } from 'vitest/config';

// Vitest owns the Challenge's unit tests in src/. The engine's own suite stays in
// scripts/engine.test.mjs and runs with node --test; Playwright's specs live in e2e/.
export default defineConfig({
	test: { include: ['src/**/*.test.ts'] },
});

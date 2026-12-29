import { defineConfig } from 'vitest/config';

// The rules, and what of the client needs no screen, are tested headless in Node. The screen is judged by pictures at
// phone size (npm run look), the installed game by npm run installed.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['rules/test/**/*.test.ts', 'client/test/**/*.test.ts'],
    // Tests print the numbers they measured for a person to read; Vitest would hide what a passing test prints.
    silent: false,
  },
});

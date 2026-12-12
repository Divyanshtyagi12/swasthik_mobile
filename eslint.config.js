// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // The Next.js API has its own lint setup: npm run backend:lint.
    ignores: ['dist/*', 'backend/**'],
  },
]);

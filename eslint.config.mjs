import { defineConfig } from 'eslint/config';
import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

export default defineConfig([
  ...next,
  ...typescript,
  {
    files: ['src/**/*.tsx'],
    // The static export intentionally serves original local and CDN images.
    rules: { '@next/next/no-img-element': 'off' },
  },
]);

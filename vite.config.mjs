import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    cssMinify: false,
  },
  preview: {
    allowedHosts: ['live-52302068576-1.omgithub.com'],
  },
});

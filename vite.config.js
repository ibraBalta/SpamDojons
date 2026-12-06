import { defineConfig } from 'vite';
import viteCompression from 'vite-plugin-compression';

export default defineConfig({
    base: './',
    plugins: [
        viteCompression({ algorithm: 'gzip' }),
        viteCompression({ algorithm: 'brotliCompress', ext: '.br' })
    ],
    build: {
        target: 'es2020',
        assetsInlineLimit: 0
    }
});
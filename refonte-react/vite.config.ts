import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `vite build --mode singlefile` met les photos et la police dans le JS/CSS : sert à fabriquer l'aperçu HTML autonome.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: './',
  build: {
    // Dossier « app » pour ne pas mélanger avec le dossier assets/ déjà présent sur le site (mentions légales, 404).
    assetsDir: 'app',
    assetsInlineLimit: mode === 'singlefile' ? 100_000_000 : 4096,
    cssCodeSplit: false,
  },
}));

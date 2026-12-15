import { defineConfig } from "vite";
import { resolve } from "node:path";

const page = (p) => resolve(import.meta.dirname, p);

export default defineConfig({
  base: "/portfolio/",
  server: { port: 8080 },
  build: {
    rollupOptions: {
      input: {
        main: page("index.html"),
        strix: page("proyectos/strix-booking/index.html"),
        salas: page("proyectos/gestion-salas/index.html"),
        cga: page("proyectos/estudio-cga/index.html"),
      },
    },
  },
});

import { defineConfig } from "vite";

/** Compila resources/ para dist/ (public-volume no Docker). resources/public/ e copiado como estaticos. */
export default defineConfig({
    root: "resources",
    build: {
        outDir: "../dist",
        emptyOutDir: false
    }
});

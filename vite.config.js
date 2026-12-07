import { defineConfig } from "vite";

/** Compila resources/ para dist/ (public-volume no Docker). public-src/ e copiado como estaticos. */
export default defineConfig({
    root: "resources",
    publicDir: "../public-src",
    build: {
        outDir: "../dist",
        emptyOutDir: false
    }
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

/**
 * Compila resources/ (uma entrada HTML por view) para public/.
 * No Docker, VITE_OUT_DIR aponta para o public-volume (/app/dist).
 * resources/public/ e copiado como estaticos.
 */
const root = fileURLToPath(new URL(".", import.meta.url));
const views = ["index", "login", "users", "profile", "upload", "pets", "products", "rooms", "search", "chat"];

export default defineConfig({
    root,
    plugins: [react()],
    build: {
        outDir: process.env.VITE_OUT_DIR ?? resolve(root, "../public"),
        emptyOutDir: false,
        rollupOptions: {
            input: Object.fromEntries(views.map((view) => [view, resolve(root, `${view}.html`)]))
        }
    }
});

import { StrictMode } from "react";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

/** Monta a view na <div id="root"> da pagina HTML */
export const mount = (view: ReactNode): void => {
    const container = document.getElementById("root");
    if (!container) throw new Error("#root nao encontrado");
    createRoot(container).render(<StrictMode>{view}</StrictMode>);
};

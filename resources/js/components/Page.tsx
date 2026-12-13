import type { ReactNode } from "react";
import { getMe } from "../api/_clientApi";
import { useAxios } from "../hooks/useAxios";
import { Header } from "./Header";

interface PageProps {
    title: string;
    children: ReactNode;
}

/** Layout das paginas autenticadas: sem token, GET /me devolve 401 e o cliente Axios manda para o login */
export const Page = ({ title, children }: PageProps) => {
    const { data: me, error, isLoading } = useAxios((signal) => getMe({ signal }));

    if (isLoading) {
        return (
            <div className="spinner-wrap" style={{ minHeight: "100vh" }} role="status">
                <div className="spinner" />
                <span>Carregando…</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="spinner-wrap" style={{ minHeight: "100vh" }}>
                <p className="alert alert-error" role="alert">⚠ {error}</p>
            </div>
        );
    }

    return (
        <div className="layout">
            <Header userName={me?.name} />
            <main className="main-content">
                <div className="section-header">
                    <h1 className="section-title">{title}</h1>
                </div>
                {children}
            </main>
        </div>
    );
};

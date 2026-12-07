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

    if (isLoading) return <p role="status">Carregando…</p>;
    if (error) return <p role="alert">{error}</p>;

    return (
        <>
            <Header userName={me?.name} />
            <main>
                <h1>{title}</h1>
                {children}
            </main>
        </>
    );
};

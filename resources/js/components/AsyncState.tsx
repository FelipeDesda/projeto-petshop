import type { ReactNode } from "react";

interface AsyncStateProps {
    isLoading: boolean;
    error: string | null;
    onRetry?: () => void;
    children: ReactNode;
}

/** Os 3 estados de toda tela: carregando, erro e sucesso (children) */
export const AsyncState = ({ isLoading, error, onRetry, children }: AsyncStateProps) => {
    if (isLoading) return <p role="status">Carregando…</p>;
    if (error) {
        return (
            <p role="alert">
                {error} {onRetry && <button type="button" onClick={onRetry}>Tentar de novo</button>}
            </p>
        );
    }
    return <>{children}</>;
};

import type { ReactNode } from "react";

interface AsyncStateProps {
    isLoading: boolean;
    error: string | null;
    onRetry?: () => void;
    children: ReactNode;
}

/** Os 3 estados de toda tela: carregando, erro e sucesso (children) */
export const AsyncState = ({ isLoading, error, onRetry, children }: AsyncStateProps) => {
    if (isLoading) {
        return (
            <div className="spinner-wrap" role="status">
                <div className="spinner" />
                <span>Carregando…</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="alert alert-error" role="alert">
                <span>⚠ {error}</span>
                {onRetry && (
                    <button type="button" className="btn btn-sm btn-secondary" onClick={onRetry}>
                        Tentar de novo
                    </button>
                )}
            </div>
        );
    }

    return <>{children}</>;
};

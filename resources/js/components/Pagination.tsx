interface PaginationProps {
    page: number;
    next: number | null;
    total: number;
    onPrevious: () => void;
    onNext: () => void;
}

export const Pagination = ({ page, next, total, onPrevious, onNext }: PaginationProps) => (
    <nav aria-label="Paginação">
        <button type="button" onClick={onPrevious} disabled={page <= 1}>
            Anterior
        </button>
        <span>
            {" "}Página {page} ({total} registros){" "}
        </span>
        <button type="button" onClick={onNext} disabled={next === null}>
            Próxima
        </button>
    </nav>
);

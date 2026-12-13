interface PaginationProps {
    page: number;
    next: number | null;
    total: number;
    onPrevious: () => void;
    onNext: () => void;
}

export const Pagination = ({ page, next, total, onPrevious, onNext }: PaginationProps) => (
    <nav className="pagination" aria-label="Paginação">
        <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onPrevious}
            disabled={page <= 1}
        >
            ← Anterior
        </button>
        <span className="pagination-info">
            Página {page} · {total} registro{total !== 1 ? "s" : ""}
        </span>
        <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onNext}
            disabled={next === null}
        >
            Próxima →
        </button>
    </nav>
);

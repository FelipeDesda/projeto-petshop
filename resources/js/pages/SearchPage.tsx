import { useState } from "react";
import type { ChangeEvent } from "react";
import { searchProducts } from "../api/_clientApi";
import { AsyncState } from "../components/AsyncState";
import { Page } from "../components/Page";
import { Pagination } from "../components/Pagination";
import { mount } from "../components/mount";
import { useDebounce } from "../hooks/useDebounce";
import { usePaginated } from "../hooks/usePaginated";

interface ResultsProps {
    query: string;
}

const Results = ({ query }: ResultsProps) => {
    const { items, page, total, next, error, isLoading, goNext, goPrevious, reload } = usePaginated(
        (currentPage, limit, signal) => searchProducts(query, currentPage, limit, { signal }),
        10
    );

    return (
        <AsyncState isLoading={isLoading} error={error} onRetry={reload}>
            <ul className="item-list">
                {items.map(({ id, name, category, price }) => (
                    <li key={id} className="item-card">
                        <div className="item-card-info">
                            <span className="item-card-title">🛍 {name}</span>
                            <span className="item-card-sub">
                                <span className="badge badge-blue">{category}</span>
                                {" · "}R$ {Number(price).toFixed(2)}
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
            {items.length === 0 && (
                <div className="empty-state">
                    <span className="empty-state-icon">🔍</span>
                    <span>Nenhum produto encontrado para "{query}".</span>
                </div>
            )}
            <Pagination page={page} next={next} total={total} onPrevious={goPrevious} onNext={goNext} />
        </AsyncState>
    );
};

const SearchContent = () => {
    const [text, setText] = useState<string>("");
    const query = useDebounce(text.trim(), 300);

    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
        setText(event.target.value);
    };

    return (
        <>
            <div className="search-bar">
                <span className="search-icon">🔍</span>
                <input
                    type="search"
                    placeholder="Buscar produtos por nome, categoria…"
                    value={text}
                    onChange={handleChange}
                />
            </div>
            {query === ""
                ? (
                    <div className="empty-state">
                        <span className="empty-state-icon">🔍</span>
                        <span>Digite para buscar produtos no catálogo.</span>
                    </div>
                )
                : <Results key={query} query={query} />
            }
        </>
    );
};

const SearchPage = () => (
    <Page title="Busca de produtos">
        <div className="card">
            <SearchContent />
        </div>
    </Page>
);

mount(<SearchPage />);
